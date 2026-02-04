const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');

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

// American Sign Language (ASL) letter hand configurations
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

app.post('/api/transcript', (req, res) => {
  const { text, isFinal } = req.body;
  
  if (text && isFinal) {
    const aslSequence = textToAslSequence(text);
    
    // Send the ASL sequence to all connected clients
    io.emit('aslSequence', {
      text: text,
      sequence: aslSequence
    });
    
    console.log(`Converted to ASL: ${text}`);
  }
  
  res.json({ success: true });
});

io.on('connection', (socket) => {
  console.log('Sign language client connected:', socket.id);
  
  socket.on('requestText', () => {
    // Can send current text if needed
  });
  
  socket.on('disconnect', () => {
    console.log('Sign language client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3002;
server.listen(PORT, () => {
  console.log(`Text-to-sign server running on port ${PORT}`);
});