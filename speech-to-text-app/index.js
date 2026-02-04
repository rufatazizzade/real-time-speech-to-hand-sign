const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const record = require('node-record-lpcm16');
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
app.use(express.static('public'));

const speechClient = new speech.SpeechClient({
  apiKey: process.env.GOOGLE_SPEECH_API_KEY || 'YOUR_API_KEY_HERE'
});

const request = {
  config: {
    encoding: 'LINEAR16',
    sampleRateHertz: 16000,
    languageCode: 'en-US',
    enableAutomaticPunctuation: true,
  },
  interimResults: true,
};

let recognizeStream = null;

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('startRecording', () => {
    if (recognizeStream) {
      recognizeStream.destroy();
    }

    recognizeStream = speechClient
      .streamingRecognize(request)
      .on('error', (error) => {
        console.error('Speech recognition error:', error);
        socket.emit('error', error.message);
      })
      .on('data', (data) => {
        const transcript = data.results[0].alternatives[0].transcript;
        const isFinal = data.results[0].isFinal;
        
        socket.emit('transcript', {
          transcript: transcript,
          isFinal: isFinal
        });

        if (isFinal) {
          console.log('Final transcript:', transcript);
        }
      });

    const recording = record.record({
      sampleRateHertz: 16000,
      threshold: 0,
      verbose: false,
      recordProgram: 'rec',
      silence: '1.0',
    });

    recording.stream()
      .on('error', (error) => {
        console.error('Recording error:', error);
        socket.emit('error', error.message);
      })
      .pipe(recognizeStream);

    socket.emit('recordingStarted');
  });

  socket.on('stopRecording', () => {
    if (recognizeStream) {
      recognizeStream.destroy();
      recognizeStream = null;
    }
    record.stop();
    socket.emit('recordingStopped');
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
    if (recognizeStream) {
      recognizeStream.destroy();
    }
    record.stop();
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Speech-to-text server running on port ${PORT}`);
});