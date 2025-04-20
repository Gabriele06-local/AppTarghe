import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Image, ActivityIndicator, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { supabase } from '../utils/supabaseClient';
import { analyzeImageWithGemini } from '../utils/geminiClient';
import { MaterialIcons } from '@expo/vector-icons';

const SearchByImageScreen = ({ navigation }) => {
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permesso negato', 'Abbiamo bisogno dei permessi per accedere alle tue foto');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permesso negato', 'Abbiamo bisogno dei permessi per accedere alla fotocamera');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const analyzeImage = async () => {
    if (!image) {
      Alert.alert('Errore', 'Carica prima un\'immagine');
      return;
    }

    setLoading(true);

    try {
      // Converti l'immagine in Base64
      const base64Image = await FileSystem.readAsStringAsync(image, {
        encoding: FileSystem.EncodingType.Base64,
      });

      // Analizza l'immagine con Gemini AI per estrarre la targa
      const licensePlateResult = await analyzeImageWithGemini(base64Image);
      
      if (!licensePlateResult) {
        Alert.alert('Errore', 'Non è stato possibile riconoscere una targa nell\'immagine');
        setLoading(false);
        return;
      }

      console.log("Targa rilevata:", licensePlateResult);

      // Cerca la targa nel database Supabase
      const { data, error } = await supabase
        .from('vehicles')
        .select('*')
        .ilike('license_plate', licensePlateResult.trim());

      if (error) {
        console.error('Errore Supabase:', error);
        throw error;
      }

      if (data && data.length > 0) {
        // Abbiamo trovato almeno un risultato
        navigation.navigate('Result', { vehicleData: data[0] });
      } else {
        // Nessun risultato trovato
        Alert.alert(
          'Nessun risultato', 
          `Nessun veicolo trovato con la targa "${licensePlateResult}". Aggiungi questo veicolo al database.`
        );
      }
    } catch (error) {
      console.error('Errore nell\'analisi dell\'immagine:', error);
      Alert.alert('Errore', 'Si è verificato un errore durante l\'analisi dell\'immagine');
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
        <Text style={styles.title}>Ricerca per Immagine</Text>
        <Text style={styles.subtitle}>
          Carica una foto della targa o del veicolo per ottenere informazioni dettagliate
        </Text>
      </View>

      <View style={styles.imageContainer}>
        {image ? (
          <Image source={{ uri: image }} style={styles.image} />
        ) : (
          <View style={styles.placeholderContainer}>
            <MaterialIcons name="add-photo-alternate" size={50} color="#1e5180" style={styles.placeholderIcon} />
            <Text style={styles.placeholderText}>
              Trascina qui un'immagine o clicca per caricare
            </Text>
            <Text style={styles.placeholderSubtext}>
              Foto della targa o del veicolo
            </Text>
          </View>
        )}
      </View>

      <View style={styles.buttonGroup}>
        <TouchableOpacity style={styles.button} onPress={pickImage}>
          <MaterialIcons name="photo-library" size={24} color="#fff" style={styles.buttonIcon} />
          <Text style={styles.buttonText}>Scegli dalla Galleria</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={takePhoto}>
          <MaterialIcons name="camera-alt" size={24} color="#fff" style={styles.buttonIcon} />
          <Text style={styles.buttonText}>Scatta Foto</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.actionButtonsContainer}>
        <TouchableOpacity
          style={[styles.analyzeButton, !image && styles.disabledButton]}
          onPress={analyzeImage}
          disabled={!image || loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              <MaterialIcons name="search" size={24} color="#fff" style={styles.buttonIcon} />
              <Text style={styles.analyzeButtonText}>Analizza Immagine</Text>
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
  imageContainer: {
    height: 300,
    backgroundColor: '#f8f9fa',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#e9ecef',
    borderStyle: 'dashed',
    marginBottom: 30,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderContainer: {
    alignItems: 'center',
    padding: 20,
  },
  placeholderIcon: {
    marginBottom: 15,
  },
  placeholderText: {
    fontSize: 16,
    textAlign: 'center',
    color: '#1e5180',
    marginBottom: 5,
    fontWeight: '500',
  },
  placeholderSubtext: {
    fontSize: 14,
    textAlign: 'center',
    color: '#666',
  },
  buttonGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#1e5180',
    borderRadius: 12,
    padding: 15,
    flex: 0.48,
    alignItems: 'center',
    flexDirection: 'row',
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
    fontSize: 16,
    fontWeight: '600',
  },
  actionButtonsContainer: {
    gap: 15,
  },
  analyzeButton: {
    backgroundColor: '#1e5180',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  analyzeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  luckyButton: {
    backgroundColor: '#28a745',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    flexDirection: 'row',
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
});

export default SearchByImageScreen; 