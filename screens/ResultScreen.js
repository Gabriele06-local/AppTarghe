import React, { useState, useEffect, useRef } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  ScrollView, 
  Image, 
  TextInput, 
  TouchableOpacity, 
  ActivityIndicator, 
  KeyboardAvoidingView, 
  Platform,
  Keyboard,
  Dimensions
} from 'react-native';
import { chatWithGemini } from '../utils/geminiClient';

const ResultScreen = ({ route }) => {
  const { vehicleData } = route.params;
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [geminiChat, setGeminiChat] = useState(null);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const scrollViewRef = useRef(null);
  const chatContainerRef = useRef(null);
  const inputRef = useRef(null);

  // Formattazione dei dati
  const formatData = (key, value) => {
    if (key === 'year') return `Anno: ${value}`;
    if (key === 'brand') return `Marca: ${value}`;
    if (key === 'model') return `Modello: ${value}`;
    if (key === 'engine') return `Motore: ${value}`;
    if (key === 'power') return `Potenza: ${value} CV`;
    if (key === 'fuel_type') return `Alimentazione: ${value}`;
    if (key === 'euro_class') return `Classe Euro: ${value}`;
    if (key === 'co2_emissions') return `Emissioni CO₂: ${value} g/km`;
    if (key === 'doors') return `Porte: ${value}`;
    if (key === 'seats') return `Posti: ${value}`;
    if (key === 'weight') return `Peso: ${value} kg`;
    if (key === 'length') return `Lunghezza: ${value} mm`;
    if (key === 'width') return `Larghezza: ${value} mm`;
    if (key === 'height') return `Altezza: ${value} mm`;
    if (key === 'transmission') return `Cambio: ${value}`;
    if (key === 'for_new_drivers') return `Adatto ai neopatentati: ${value ? 'Sì' : 'No'}`;
    return `${key}: ${value}`;
  };

  // Priorità per la visualizzazione
  const priorityFields = [
    'brand', 'model', 'year', 'fuel_type', 'engine', 'power', 
    'euro_class', 'co2_emissions', 'transmission', 'for_new_drivers'
  ];

  // Campi da non visualizzare
  const excludedFields = ['id', 'license_plate', 'image_url', 'created_at', 'updated_at'];

  // Ordina i campi per priorità
  const sortedEntries = Object.entries(vehicleData)
    .filter(([key]) => !excludedFields.includes(key))
    .sort(([keyA], [keyB]) => {
      const indexA = priorityFields.indexOf(keyA);
      const indexB = priorityFields.indexOf(keyB);
      
      if (indexA === -1 && indexB === -1) return 0;
      if (indexA === -1) return 1;
      if (indexB === -1) return -1;
      
      return indexA - indexB;
    });

  // Gestione del monitoraggio della tastiera
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      () => {
        setKeyboardVisible(true);
        scrollToBottom();
      }
    );
    const keyboardDidHideListener = Keyboard.addListener(
      'keyboardDidHide',
      () => {
        setKeyboardVisible(false);
      }
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  // Inizializza la chat con Gemini
  useEffect(() => {
    const setupChat = async () => {
      try {
        // Inizializza la chat con un messaggio di benvenuto
        const initialMessage = `Ciao! Ho trovato informazioni sul veicolo con targa ${vehicleData.license_plate}. 
Per motivi di privacy, non posso accedere direttamente ai dati del veicolo. 
Se vuoi informazioni specifiche, puoi chiedermi e ti aiuterò a trovarle!`;
        setMessages([{ text: initialMessage, isUser: false }]);
      } catch (error) {
        console.error('Errore durante l\'inizializzazione della chat:', error);
        setMessages([
          { 
            id: Date.now(), 
            text: "Mi dispiace, c'è stato un problema nella connessione all'assistente. Riprova più tardi.", 
            isUser: false,
            timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
          }
        ]);
      }
    };
    
    setupChat();
  }, [vehicleData]);

  // Scorri automaticamente quando vengono aggiunti nuovi messaggi
  useEffect(() => {
    if (messages.length > 0) {
      scrollToBottom();
    }
  }, [messages]);

  const scrollToBottom = () => {
    setTimeout(() => {
      if (scrollViewRef.current) {
        scrollViewRef.current.scrollToEnd({ animated: true });
      }
    }, 100);
  };

  // Funzione per inviare un messaggio
  const sendMessage = async () => {
    if (!inputText.trim() || isLoading) return;
    
    const currentTime = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    const userMessage = { 
      id: Date.now(), 
      text: inputText.trim(), 
      isUser: true,
      timestamp: currentTime
    };
    
    setMessages(prevMessages => [...prevMessages, userMessage]);
    setInputText('');
    setIsLoading(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 100));
      scrollToBottom();
      
      // Richiesta a Gemini con la history
      const history = messages.map(msg => ({
        role: msg.isUser ? "user" : "model",
        text: msg.text
      }));
      
      const response = await chatWithGemini(history);
      
      const botMessage = { 
        id: Date.now() + 1, 
        text: response || "Mi dispiace, non sono riuscito a elaborare una risposta. Riprova con una domanda diversa.", 
        isUser: false,
        timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
      };
      
      setMessages(prevMessages => [...prevMessages, botMessage]);
    } catch (error) {
      console.error('Errore nell\'invio del messaggio:', error);
      const errorMessage = { 
        id: Date.now() + 1, 
        text: "Mi dispiace, si è verificato un errore durante l'elaborazione della risposta. Riprova più tardi.", 
        isUser: false,
        timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
      };
      setMessages(prevMessages => [...prevMessages, errorMessage]);
    } finally {
      setIsLoading(false);
      scrollToBottom();
    }
  };

  // Gestione dell'invio tramite tasto "enter"
  const handleKeyPress = ({ nativeEvent }) => {
    if (nativeEvent.key === 'Enter' && !nativeEvent.shiftKey) {
      // Solo su desktop, non su mobile
      if (Platform.OS !== 'ios' && Platform.OS !== 'android') {
        sendMessage();
        return true;
      }
    }
    return false;
  };

  const handleSend = async () => {
    if (inputText.trim() === '') return;

    const userMessage = { text: inputText, isUser: true };
    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      const history = [...messages, userMessage];
      const response = await chatWithGemini(history);
      setMessages(prev => [...prev, { text: response, isUser: false }]);
    } catch (error) {
      console.error("Errore durante l'invio del messaggio:", error);
      setMessages(prev => [...prev, { 
        text: "Mi dispiace, si è verificato un errore durante l'elaborazione della tua richiesta.", 
        isUser: false 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const initializeChat = async () => {
    try {
      setIsLoading(true);
      const initialMessage = `Ciao! Ho trovato informazioni sul veicolo con targa ${vehicleData.license_plate}. Come posso aiutarti?`;
      setMessages([{ text: initialMessage, isUser: false }]);
      setIsLoading(false);
    } catch (error) {
      console.error("Errore durante l'inizializzazione della chat:", error);
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <ScrollView 
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollViewContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.licensePlate}>{vehicleData.license_plate}</Text>
          </View>

          {vehicleData.image_url && (
            <View style={styles.imageContainer}>
              <Image 
                source={{ uri: vehicleData.image_url }} 
                style={styles.vehicleImage}
                resizeMode="cover"
              />
            </View>
          )}

          <View style={styles.infoContainer}>
            <Text style={styles.vehicleName}>
              {vehicleData.brand} {vehicleData.model}
            </Text>
            
            <View style={styles.divider} />
            
            {sortedEntries.map(([key, value]) => {
              if (key !== 'brand' && key !== 'model' && value) {
                return (
                  <View key={key} style={styles.infoRow}>
                    <Text style={styles.infoText}>{formatData(key, value)}</Text>
                  </View>
                );
              }
              return null;
            })}
          </View>
        </View>
        
        <View style={styles.chatSection} ref={chatContainerRef}>
          <View style={styles.chatHeaderContainer}>
            <Text style={styles.chatTitle}>Assistente Automobilistico</Text>
            {messages.length > 1 && (
              <TouchableOpacity 
                style={styles.clearChatButton}
                onPress={() => {
                  setMessages([messages[0]]); // Mantieni solo il messaggio di benvenuto
                }}
              >
                <Text style={styles.clearChatText}>Pulisci chat</Text>
              </TouchableOpacity>
            )}
          </View>
          
          <View style={styles.chatContainer}>
            {messages.map((message, index) => (
              <View key={message.id || `message-${index}`} style={styles.messageWrapper}>
                <View 
                  style={[
                    styles.messageBubble,
                    message.isUser ? styles.userBubble : styles.botBubble,
                  ]}
                >
                  <Text style={styles.messageText}>{message.text}</Text>
                  <Text style={styles.timestampText}>{message.timestamp}</Text>
                </View>
                
                {/* Se è l'ultimo messaggio dell'assistente e c'è un caricamento in corso, mostra lo spinner sotto */}
                {index === messages.length - 1 && !message.isUser && isLoading && (
                  <View style={styles.typingIndicator}>
                    <Text style={styles.typingText}>Sta scrivendo</Text>
                    <ActivityIndicator size="small" color="#1e5180" style={styles.typingDots} />
                  </View>
                )}
              </View>
            ))}
            
            {isLoading && messages.length > 0 && messages[messages.length - 1].isUser && (
              <View key="typing-indicator" style={styles.typingIndicator}>
                <Text style={styles.typingText}>Sta scrivendo</Text>
                <ActivityIndicator size="small" color="#1e5180" style={styles.typingDots} />
              </View>
            )}
          </View>
        </View>
        
        {/* Spazio extra sotto per garantire che l'ultima risposta sia visibile sopra l'input */}
        <View style={{ height: 60 }} />
      </ScrollView>
      
      <View style={[
        styles.inputContainer,
        keyboardVisible && Platform.OS === 'ios' ? { paddingBottom: 10 } : {}
      ]}>
        <TextInput
          ref={inputRef}
          style={styles.input}
          placeholder="Fai una domanda sull'auto..."
          value={inputText}
          onChangeText={setInputText}
          multiline
          maxLength={500}
          onSubmitEditing={Platform.OS === 'web' ? sendMessage : undefined}
          onKeyPress={handleKeyPress}
          blurOnSubmit={false}
        />
        <TouchableOpacity 
          style={[
            styles.sendButton, 
            (!inputText.trim() || isLoading) && styles.disabledButton
          ]}
          onPress={sendMessage}
          disabled={!inputText.trim() || isLoading}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.sendButtonText}>Invia</Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    padding: 15,
    paddingBottom: 80, // Aumentato per garantire spazio extra
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 20,
  },
  header: {
    backgroundColor: '#1e5180',
    padding: 15,
    alignItems: 'center',
  },
  licensePlate: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 1,
  },
  imageContainer: {
    width: '100%',
    height: 200,
  },
  vehicleImage: {
    width: '100%',
    height: '100%',
  },
  infoContainer: {
    padding: 20,
  },
  vehicleName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  divider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 15,
  },
  infoRow: {
    marginBottom: 10,
  },
  infoText: {
    fontSize: 15,
    color: '#444',
  },
  chatSection: {
    marginTop: 10,
    marginBottom: 20,
  },
  chatHeaderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  chatTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e5180',
  },
  clearChatButton: {
    padding: 5,
  },
  clearChatText: {
    color: '#1e5180',
    fontSize: 14,
  },
  chatContainer: {
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#eee',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  messageWrapper: {
    marginBottom: 15,
  },
  messageBubble: {
    padding: 12,
    borderRadius: 20,
    maxWidth: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  userBubble: {
    backgroundColor: '#e2f0ff',
    alignSelf: 'flex-end',
    borderBottomRightRadius: 4,
  },
  botBubble: {
    backgroundColor: '#f0f0f0',
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 15,
    color: '#333',
    lineHeight: 20,
  },
  timestampText: {
    fontSize: 10,
    color: '#888',
    alignSelf: 'flex-end',
    marginTop: 4,
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 5,
    marginLeft: 10,
  },
  typingText: {
    fontSize: 12,
    color: '#888',
    marginRight: 5,
  },
  typingDots: {
    marginLeft: 5,
  },
  inputContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    padding: 10,
    paddingBottom: Platform.OS === 'ios' ? 25 : 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
  },
  input: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    fontSize: 16,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  sendButton: {
    backgroundColor: '#1e5180',
    borderRadius: 25,
    width: 70,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  disabledButton: {
    backgroundColor: '#a0a0a0',
  },
  sendButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  }
});

export default ResultScreen;