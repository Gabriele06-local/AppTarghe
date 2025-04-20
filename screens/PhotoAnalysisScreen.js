const handlePhotoAnalysis = async () => {
  if (!photo) return;

  try {
    setLoading(true);
    const base64Image = await FileSystem.readAsStringAsync(photo.uri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    const targa = await analyzeImageWithGemini(base64Image);
    
    if (targa) {
      setMessages(prev => [...prev, { 
        text: `Ho rilevato la targa: ${targa}`, 
        isUser: false 
      }]);
    } else {
      setMessages(prev => [...prev, { 
        text: "Non sono riuscito a rilevare una targa nell'immagine.", 
        isUser: false 
      }]);
    }
  } catch (error) {
    console.error("Errore durante l'analisi della foto:", error);
    setMessages(prev => [...prev, { 
      text: "Si è verificato un errore durante l'analisi dell'immagine.", 
      isUser: false 
    }]);
  } finally {
    setLoading(false);
  }
}; 