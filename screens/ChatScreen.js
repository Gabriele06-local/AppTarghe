const initializeChat = async () => {
  try {
    setLoading(true);
    const initialMessage = "Ciao! Sono il tuo assistente per le targhe. Come posso aiutarti?";
    setMessages([{ text: initialMessage, isUser: false }]);
    setLoading(false);
  } catch (error) {
    console.error("Errore durante l'inizializzazione della chat:", error);
    setLoading(false);
  }
};

const handleSend = async () => {
  if (input.trim() === '') return;

  const userMessage = { text: input, isUser: true };
  setMessages(prev => [...prev, userMessage]);
  setInput('');
  setLoading(true);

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
    setLoading(false);
  }
}; 