const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const speech = require('@google-cloud/speech');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Speech to text setup
const speechClient = new speech.SpeechClient({
  apiKey: process.env.GOOGLE_SPEECH_API_KEY || 'YOUR_API_KEY_HERE'
});

const speechRequest = {
  config: {
    encoding: 'LINEAR16',
    sampleRateHertz: 16000,
    languageCode: 'en-US',
    enableAutomaticPunctuation: true,
  },
  interimResults: true,
};

// ASL letter configurations (same as text-to-sign-app)
const aslLetters = {
  'A': { fingers: [0, 0, 0, 0, 0], thumb: [0, 0, 0], wrist: 0 },
  'B': { fingers: [1, 1, 1, 1, 1], thumb: [0.5, 0.5, 0], wrist: 0 },
  'C': { fingers: [0.5, 0.5, 0.5, 0.5, 0.5], thumb: [0.3, 0.3, 0], wrist: 0.3 },
  'D': { fingers: [0.8, 1, 0.3, 0.3, 0.3], thumb: [0.5, 0.5, 0], wrist: 0 },
  'E': { fingers: [0.2, 0.2, 0.2, 0.2, 0.2], thumb: [0.3, 0.5, 0], wrist: 0 },
  'F': { fingers: [1, 1, 0.3, 0.3, 0.3], thumb: [1, 0.5, 0], wrist: 0 },
  'G': { fingers: [0.3, 1, 0.3, 0.3, 0.3], thumb: [0.5, 0.5, 0], wrist: -0.5 },
  'H': { fingers: [1, 1, 0.3, 0.3, 0.3], thumb: [0.5, 0.5, 0], wrist: -0.5 },
  'I': { fingers: [0.3, 0.3, 0.3, 0.3, 1], thumb: [0.3, 0.3, 0], wrist: 0 },
  'J': { fingers: [0.3, 0.3, 0.3, 0.3, 1], thumb: [0.3, 0.3, 0], wrist: 0, movement: 'circle' },
  'K': { fingers: [0.3, 1, 1, 0.3, 0.3], thumb: [1, 0.5, 0], wrist: 0 },
  'L': { fingers: [1, 0.3, 0.3, 0.3, 0.3], thumb: [1, 1, 0], wrist: 0 },
  'M': { fingers: [0.3, 0.3, 0.3, 0.3, 0.3], thumb: [1, 0.5, 0], wrist: 0 },
  'N': { fingers: [0.3, 0.3, 0.3, 0.3, 0.3], thumb: [0.8, 0.5, 0], wrist: 0 },
  'O': { fingers: [0.5, 0.5, 0.5, 0.5, 0.5], thumb: [0.5, 0.5, 0], wrist: 0 },
  'P': { fingers: [0.3, 1, 1, 0.3, 0.3], thumb: [1, 0.5, 0], wrist: 0.5 },
  'Q': { fingers: [1, 0.3, 0.3, 0.3, 0.3], thumb: [1, 1, 0], wrist: 0.5 },
  'R': { fingers: [0.3, 1, 0.8, 0.3, 0.3], thumb: [0.5, 0.5, 0], wrist: 0 },
  'S': { fingers: [0.2, 0.2, 0.2, 0.2, 0.2], thumb: [0.8, 0.3, 0], wrist: 0 },
  'T': { fingers: [0.2, 0.2, 0.2, 0.2, 0.2], thumb: [0.6, 0.3, 0], wrist: 0 },
  'U': { fingers: [0.3, 0.3, 1, 1, 0.3], thumb: [0.5, 0.5, 0], wrist: 0 },
  'V': { fingers: [0.3, 0.3, 1, 1, 0.3], thumb: [0.5, 0.5, 0], wrist: 0 },
  'W': { fingers: [0.3, 1, 1, 1, 0.3], thumb: [0.5, 0.5, 0], wrist: 0 },
  'X': { fingers: [0.3, 0.3, 0.8, 0.3, 0.3], thumb: [0.5, 0.5, 0], wrist: 0 },
  'Y': { fingers: [0.3, 0.3, 0.3, 0.3, 1], thumb: [1, 0.3, 0], wrist: 0 },
  'Z': { fingers: [1, 0.3, 0.3, 0.3, 0.3], thumb: [0.5, 0.5, 0], wrist: 0, movement: 'zigzag' },
  ' ': { fingers: [0.3, 0.3, 0.3, 0.3, 0.3], thumb: [0.5, 0.5, 0], wrist: 0 }
};

function textToAslSequence(text) {
  const upperText = text.toUpperCase();
  const sequence = [];
  
  for (let char of upperText) {
    if (aslLetters[char]) {
      sequence.push({
        letter: char,
        handConfig: aslLetters[char],
        duration: 1000
      });
    }
  }
  
  return sequence;
}

let currentText = '';
let aslSequence = [];

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  // Mock speech recognition for demo (no Google Cloud required)
  let mockRecognitionInterval = null;
  let mockTexts = ['Hello', 'World', 'Sign', 'Language', 'Test'];
  let mockIndex = 0;

  socket.on('startSpeechRecognition', () => {
    socket.emit('speechRecognitionStarted');
    
    mockRecognitionInterval = setInterval(() => {
      const mockText = mockTexts[mockIndex % mockTexts.length];
      mockIndex++;
      
      socket.emit('transcript', {
        transcript: mockText,
        isFinal: true
      });

      currentText += mockText + ' ';
      const newSequence = textToAslSequence(mockText);
      aslSequence = aslSequence.concat(newSequence);
      
      // Broadcast ASL sequence to all clients
      io.emit('aslSequence', {
        text: mockText,
        sequence: newSequence,
        fullText: currentText,
        fullSequence: aslSequence
      });
      
      console.log('Mock transcript:', mockText);
    }, 3000);
  });

  socket.on('stopSpeechRecognition', () => {
    if (mockRecognitionInterval) {
      clearInterval(mockRecognitionInterval);
      mockRecognitionInterval = null;
    }
  });

  // ASL events
  socket.on('requestCurrentSequence', () => {
    socket.emit('aslSequence', {
      text: currentText,
      sequence: aslSequence,
      fullText: currentText,
      fullSequence: aslSequence
    });
  });

  socket.on('clearText', () => {
    currentText = '';
    aslSequence = [];
    io.emit('textCleared');
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3002;
server.listen(PORT, () => {
  console.log(`Integrated speech-to-sign application running on port ${PORT}`);
  console.log(`Open http://localhost:${PORT} to use the application`);
});