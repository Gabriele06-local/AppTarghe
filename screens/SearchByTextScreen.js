import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { supabase } from '../utils/supabaseClient';
import { MaterialIcons } from '@expo/vector-icons';

const SearchByTextScreen = ({ navigation }) => {
  const [licensePlate, setLicensePlate] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!licensePlate.trim()) {
      Alert.alert('Errore', 'Inserisci una targa valida');
      return;
    }

    setLoading(true);

    try {
      // Cerca nel database Supabase
      const { data, error } = await supabase
        .from('vehicles')
        .select('*')
        .ilike('license_plate', licensePlate.trim())
        .single();

      if (error) throw error;

      if (data) {
        navigation.navigate('Result', { vehicleData: data });
      } else {
        Alert.alert('Nessun risultato', 'Nessun veicolo trovato con questa targa');
      }
    } catch (error) {
      console.error('Errore nella ricerca:', error);
      Alert.alert('Errore', 'Si è verificato un errore durante la ricerca');
    } finally {
      setLoading(false);
    }
  };

  const getRandomVehicle = async () => {
    setLoading(true);
    try {
      // Ottieni il conteggio totale dei veicoli
      const { count, error: countError } = await supabase
        .from('vehicles')
        .select('*', { count: 'exact', head: true });

      if (countError) throw countError;

      // Genera un offset casuale
      const randomOffset = Math.floor(Math.random() * count);

      // Ottieni un veicolo casuale
      const { data, error } = await supabase
        .from('vehicles')
        .select('*')
        .range(randomOffset, randomOffset);

      if (error) throw error;

      if (data && data.length > 0) {
        navigation.navigate('Result', { vehicleData: data[0] });
      } else {
        Alert.alert('Errore', 'Nessun veicolo trovato nel database');
      }
    } catch (error) {
      console.error('Errore nel recupero del veicolo casuale:', error);
      Alert.alert('Errore', 'Si è verificato un errore durante il recupero del veicolo casuale');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Ricerca per Targa</Text>
        <Text style={styles.subtitle}>
          Inserisci la targa del veicolo per ottenere informazioni dettagliate
        </Text>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.inputContainer}>
          <MaterialIcons name="directions-car" size={24} color="#1e5180" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="ES. AB123CD"
            placeholderTextColor="#999"
            value={licensePlate}
            onChangeText={setLicensePlate}
            autoCapitalize="characters"
            autoCorrect={false}
          />
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.searchButton, !licensePlate.trim() && styles.disabledButton]}
            onPress={handleSearch}
            disabled={loading || !licensePlate.trim()}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <MaterialIcons name="search" size={24} color="#fff" style={styles.buttonIcon} />
                <Text style={styles.buttonText}>Cerca Veicolo</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.luckyButton}
            onPress={getRandomVehicle}
            disabled={loading}
          >
            <MaterialIcons name="casino" size={24} color="#fff" style={styles.buttonIcon} />
            <Text style={styles.luckyButtonText}>Mi sento fortunato</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.infoContainer}>
        <MaterialIcons name="info-outline" size={24} color="#1e5180" style={styles.infoIcon} />
        <Text style={styles.infoText}>
          Inserisci la targa senza spazi e in maiuscolo. Se non conosci la targa, puoi usare "Mi sento fortunato" per scoprire un veicolo casuale.
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    padding: 20,
  },
  header: {
    marginTop: 20,
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#1e5180',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
    lineHeight: 22,
  },
  searchContainer: {
    marginBottom: 30,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
    marginBottom: 20,
    paddingHorizontal: 15,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 15,
    fontSize: 18,
    color: '#333',
  },
  buttonContainer: {
    gap: 15,
  },
  searchButton: {
    backgroundColor: '#1e5180',
    borderRadius: 12,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  buttonIcon: {
    marginRight: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  luckyButton: {
    backgroundColor: '#28a745',
    borderRadius: 12,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  luckyButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  disabledButton: {
    backgroundColor: '#a0a0a0',
  },
  infoContainer: {
    flexDirection: 'row',
    backgroundColor: '#e8f4fc',
    borderRadius: 12,
    padding: 15,
    alignItems: 'flex-start',
  },
  infoIcon: {
    marginRight: 10,
    marginTop: 2,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
});

export default SearchByTextScreen; 