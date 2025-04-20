import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { analyzeWithGemini } from '../utils/geminiClient';

const HomeScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState('');
  const [selectedQuestion, setSelectedQuestion] = useState(null);

  const handleQuestionPress = async (question) => {
    setSelectedQuestion(question);
    setLoading(true);
    setAiResponse('');

    try {
      // Costruisci il prompt per Gemini
      const prompt = `Rispondi alla seguente domanda sui veicoli in modo conciso e informativo: ${question}`;
      
      // Ottieni la risposta da Gemini
      const response = await analyzeWithGemini(prompt);
      
      if (response) {
        setAiResponse(response);
      } else {
        setAiResponse('Mi dispiace, non sono riuscito a generare una risposta. Riprova più tardi.');
      }
    } catch (error) {
      console.error('Errore nella generazione della risposta:', error);
      setAiResponse('Si è verificato un errore. Riprova più tardi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Ricerca Intelligente Targhe</Text>
        <Text style={styles.subtitle}>
          Scopri tutti i dettagli di un veicolo inserendo la targa o caricando una foto
        </Text>
      </View>

      <View style={styles.buttonsContainer}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('SearchByText')}
        >
          <View style={styles.buttonContent}>
            <MaterialIcons name="search" size={24} color="#1e5180" />
            <Text style={styles.buttonText}>Ricerca Manuale</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('SearchByImage')}
        >
          <View style={styles.buttonContent}>
            <MaterialIcons name="photo-camera" size={24} color="#1e5180" />
            <Text style={styles.buttonText}>Carica Immagine</Text>
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.chatContainer}>
        <View style={styles.chatBubble}>
          <MaterialIcons name="chat-bubble" size={20} color="#1e5180" style={styles.chatIcon} />
          <Text style={styles.chatText}>
            Ciao! Inserisci una targa o carica una foto e ti dirò tutto sul veicolo. Vuoi anche sapere se puoi guidarlo a 18 anni?
          </Text>
        </View>
        
        <View style={styles.chipContainer}>
          <TouchableOpacity 
            style={[styles.chip, selectedQuestion === 'Dopo quanti anni non si è più neopatentati?' && styles.selectedChip]}
            onPress={() => handleQuestionPress('Dopo quanti anni non si è più neopatentati?')}
          >
            <MaterialIcons name="person" size={16} color="#1e5180" style={styles.chipIcon} />
            <Text style={styles.chipText}>Quando non si è più neopatentati?</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.chip, selectedQuestion === 'Quali sono le classi ambientali delle auto?' && styles.selectedChip]}
            onPress={() => handleQuestionPress('Quali sono le classi ambientali delle auto?')}
          >
            <MaterialIcons name="eco" size={16} color="#1e5180" style={styles.chipIcon} />
            <Text style={styles.chipText}>Classi ambientali auto?</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.chip, selectedQuestion === 'Quali documenti servono per guidare?' && styles.selectedChip]}
            onPress={() => handleQuestionPress('Quali documenti servono per guidare?')}
          >
            <MaterialIcons name="description" size={16} color="#1e5180" style={styles.chipIcon} />
            <Text style={styles.chipText}>Documenti per guidare?</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.chip, selectedQuestion === 'Quali sono le regole per i neopatentati?' && styles.selectedChip]}
            onPress={() => handleQuestionPress('Quali sono le regole per i neopatentati?')}
          >
            <MaterialIcons name="gavel" size={16} color="#1e5180" style={styles.chipIcon} />
            <Text style={styles.chipText}>Regole per neopatentati?</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.chip, selectedQuestion === 'Quali sono le sanzioni per eccesso di velocità?' && styles.selectedChip]}
            onPress={() => handleQuestionPress('Quali sono le sanzioni per eccesso di velocità?')}
          >
            <MaterialIcons name="speed" size={16} color="#1e5180" style={styles.chipIcon} />
            <Text style={styles.chipText}>Sanzioni per eccesso di velocità?</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.chip, selectedQuestion === 'Come funziona il sistema di patente a punti?' && styles.selectedChip]}
            onPress={() => handleQuestionPress('Come funziona il sistema di patente a punti?')}
          >
            <MaterialIcons name="stars" size={16} color="#1e5180" style={styles.chipIcon} />
            <Text style={styles.chipText}>Patente a punti?</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.chip, selectedQuestion === 'Quali sono le regole per il trasporto di bambini?' && styles.selectedChip]}
            onPress={() => handleQuestionPress('Quali sono le regole per il trasporto di bambini?')}
          >
            <MaterialIcons name="child-care" size={16} color="#1e5180" style={styles.chipIcon} />
            <Text style={styles.chipText}>Trasporto bambini?</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.chip, selectedQuestion === 'Come funziona l\'assicurazione auto?' && styles.selectedChip]}
            onPress={() => handleQuestionPress('Come funziona l\'assicurazione auto?')}
          >
            <MaterialIcons name="security" size={16} color="#1e5180" style={styles.chipIcon} />
            <Text style={styles.chipText}>Assicurazione auto?</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.chip, selectedQuestion === 'Quali sono le regole per il trasporto di animali?' && styles.selectedChip]}
            onPress={() => handleQuestionPress('Quali sono le regole per il trasporto di animali?')}
          >
            <MaterialIcons name="pets" size={16} color="#1e5180" style={styles.chipIcon} />
            <Text style={styles.chipText}>Trasporto animali?</Text>
          </TouchableOpacity>
        </View>

        {selectedQuestion && (
          <View style={styles.responseContainer}>
            <View style={styles.questionContainer}>
              <MaterialIcons name="help-outline" size={20} color="#1e5180" style={styles.questionIcon} />
              <Text style={styles.questionText}>{selectedQuestion}</Text>
            </View>
            
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color="#1e5180" />
                <Text style={styles.loadingText}>Sto pensando...</Text>
              </View>
            ) : (
              <View style={styles.aiResponseContainer}>
                <MaterialIcons name="smart-toy" size={20} color="#1e5180" style={styles.aiIcon} />
                <Text style={styles.aiResponseText}>{aiResponse}</Text>
              </View>
            )}
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    marginTop: 40,
    marginBottom: 40,
    paddingHorizontal: 20,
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
  buttonsContainer: {
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  button: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e5180',
  },
  chatContainer: {
    marginTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  chatBubble: {
    backgroundColor: '#e8f4fc',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    flexDirection: 'row',
    alignItems: 'flex-start',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  chatIcon: {
    marginRight: 10,
    marginTop: 2,
  },
  chatText: {
    fontSize: 15,
    color: '#333',
    lineHeight: 22,
    flex: 1,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  chip: {
    backgroundColor: '#f8f9fa',
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  selectedChip: {
    backgroundColor: '#e8f4fc',
    borderColor: '#1e5180',
  },
  chipIcon: {
    marginRight: 6,
  },
  chipText: {
    fontSize: 14,
    color: '#1e5180',
    fontWeight: '500',
  },
  responseContainer: {
    backgroundColor: '#f8f9fa',
    borderRadius: 16,
    padding: 20,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  questionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  questionIcon: {
    marginRight: 10,
  },
  questionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e5180',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  loadingText: {
    marginLeft: 10,
    fontSize: 16,
    color: '#666',
  },
  aiResponseContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  aiIcon: {
    marginRight: 10,
    marginTop: 2,
  },
  aiResponseText: {
    flex: 1,
    fontSize: 15,
    color: '#333',
    lineHeight: 22,
  },
});

export default HomeScreen; 