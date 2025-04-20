// Funzione per chiamare Gemini AI via REST
import { GEMINI_API_KEY } from '@env';

// Funzione per convertire un'immagine base64 in un formato accettato da Gemini
function fileToGenerativePart(base64Data, mimeType = 'image/jpeg') {
  return {
    inlineData: {
      data: base64Data,
      mimeType
    },
  };
}

/**
 * Analizza un'immagine con Gemini AI per estrarre la targa
 * @param {string} base64Image - Immagine in formato base64
 * @returns {Promise<string>} - Targa estratta dall'immagine
 */
export const analyzeImageWithGemini = async (base64Image) => {
  try {
    const prompt = "Analizza questa immagine e estrai la targa del veicolo. Rispondi SOLO con la targa, senza spiegazioni o testo aggiuntivo. Se non vedi una targa, rispondi con 'Nessuna targa rilevata'.";
    const response = await fetch('https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=' + GEMINI_API_KEY, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: prompt },
            { inlineData: { data: base64Image, mimeType: 'image/jpeg' } }
          ]
        }],
      }),
    });
    const data = await response.json();
    console.log("Risposta completa da Gemini:", JSON.stringify(data, null, 2));
    if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) {
      // Rimuovo tutti gli spazi dalla risposta della targa
      const targa = data.candidates[0].content.parts.map(p => p.text).join(' ').replace(/\s+/g, '');
      return targa;
    }
    return 'Nessuna risposta valida da Gemini.';
  } catch (error) {
    console.error("Errore nell'analisi dell'immagine con Gemini:", error);
    return null;
  }
};

/**
 * Analizza un testo con Gemini AI
 * @param {string} prompt - Il prompt da inviare a Gemini
 * @returns {Promise<string>} - Risposta generata da Gemini
 */
export const analyzeWithGemini = async (prompt) => {
  try {
    const response = await fetch('https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=' + GEMINI_API_KEY, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    });
    const data = await response.json();
    if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) {
      return data.candidates[0].content.parts.map(p => p.text).join(' ');
    }
    return 'Nessuna risposta valida da Gemini.';
  } catch (error) {
    console.error("Errore nell'analisi del testo con Gemini:", error);
    return "Mi dispiace, si è verificato un errore durante l'elaborazione della tua richiesta.";
  }
};

export const chatWithGemini = async (history) => {
  try {
    const systemPrompt = "Sei un assistente automobilistico esperto. Rispondi in modo chiaro e conciso alle domande dell'utente.";

    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=' + GEMINI_API_KEY,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: systemPrompt },
              ...history.map(msg => ({ text: msg.text }))
            ]
          }]
        }),
      }
    );
    const data = await response.json();
    console.log("Risposta completa da Gemini:", JSON.stringify(data, null, 2));
    
    if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) {
      const responseText = data.candidates[0].content.parts.map(p => p.text).join(' ');
      return responseText || "Mi dispiace, non ho capito la tua domanda. Puoi riformularla?";
    }
    
    if (data.error) {
      console.error("Errore da Gemini:", data.error);
      return "Mi dispiace, si è verificato un errore durante l'elaborazione della risposta. Riprova più tardi.";
    }
    
    return "Mi dispiace, non ho ricevuto una risposta valida. Puoi riformulare la tua domanda?";
  } catch (error) {
    console.error("Errore nella chat con Gemini:", error);
    return "Mi dispiace, si è verificato un errore durante la chat. Riprova più tardi.";
  }
};

// Le funzioni di chat legacy sono state rimosse perché non compatibili con Expo/React Native. 