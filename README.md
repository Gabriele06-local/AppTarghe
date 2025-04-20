# AppTarghe - Applicazione Mobile per Analisi Veicoli

## Descrizione
AppTarghe è un'applicazione mobile sviluppata con React Native che permette agli utenti di analizzare e ottenere informazioni sui veicoli utilizzando l'intelligenza artificiale di Google Gemini. L'app offre un'interfaccia utente moderna e intuitiva per interagire con il sistema di analisi AI.

## Funzionalità Principali
- Interfaccia utente moderna e reattiva
- Integrazione con Google Gemini AI per l'analisi dei veicoli
- Sistema di domande predefinite per facilitare l'interazione
- Supporto per domande personalizzate
- Visualizzazione chiara delle risposte dell'AI

## Requisiti di Sistema
- Aver installato precedentamente Node.js (versione LTS raccomandata) https://nodejs.org/en
- npm o yarn
- Expo CLI
- Un account Google Cloud con accesso all'API Gemini

## Installazione

Scaricare l'applicazione Expo Go sul proprio dispositivo

1. Aprire il terminale del prorpio IDE(ctrl + ò):   (Qua non serve perchè non ce un'altra cartella interna)
```bash
cd AppTarghe
```

2. Installa le dipendenze:
```bash
npm install
# oppure
yarn install
```

3. Configura le variabili d'ambiente:    (sono già presenti)
Crea un file `.env` nella root del progetto e aggiungi:
```
GEMINI_API_KEY=your_api_key_here
```

## Avvio dell'Applicazione

Per avviare l'applicazione in modalità sviluppo:
```bash
npx expo start
```

## Struttura del Progetto
```
AppTarghe/
├── assets/         # Immagini e risorse statiche
├── screens/        # Schermate dell'applicazione
├── utils/          # Utility e helper functions
├── App.js          # Entry point dell'applicazione
└── package.json    # Dipendenze e script
```

## Utilizzo
1. Avvia l'applicazione
2. Nella schermata principale, troverai domande predefinite o potrai inserire la tua domanda
3. Inserisci la targa del veicolo o la tua domanda
4. Attendi la risposta dell'AI
5. Visualizza i risultati dell'analisi

## Tecnologie Utilizzate
- React Native
- Expo
- Google Gemini AI
- React Navigation
- React Native Paper

## Contribuire
Le pull request sono benvenute. Per modifiche importanti, apri prima un issue per discutere cosa vorresti cambiare.

## Licenza
[MIT](https://choosealicense.com/licenses/mit/) 