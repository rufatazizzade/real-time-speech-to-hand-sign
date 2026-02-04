# Speech to Hand Sign Converter

A fully functional application that captures speech from your microphone, converts it to text, and then displays the text as American Sign Language (ASL) hand signs using a 3D animated avatar.

## 🌟 Features

- **Real-time Speech Recognition**: Captures audio from your microphone and converts it to text using Google Cloud Speech API
- **3D Hand Sign Avatar**: Displays ASL letters using an animated 3D hand model
- **Interactive Interface**: Modern, responsive web interface with controls for recording and avatar manipulation
- **Real-time Processing**: Instant conversion from speech to text to hand signs
- **Multi-component Architecture**: Modular design with separate speech-to-text and text-to-sign components

## 📋 Requirements

- Node.js (v14 or higher)
- Google Cloud Speech API credentials
- Microphone access
- Modern web browser with WebGL support

## 🚀 Setup Instructions

### 1. Install Dependencies

```bash
# Navigate to the integrated application directory
cd integrated-app

# Install all dependencies
npm run install-all

# Or install manually in each directory:
cd ../speech-to-text-app && npm install
cd ../text-to-sign-app && npm install
cd ../integrated-app && npm install
```

### 2. Set Up Google Cloud Speech API

1. Create a Google Cloud Project
2. Enable Speech-to-Text API
3. Create an API Key:
   - Go to "Credentials" → "Create Credentials" → "API Key"
   - Copy the generated API key
4. Configure the API key using one of these methods:

#### Method 1: Environment Variable (Recommended)
```bash
# Set in your terminal
export GOOGLE_SPEECH_API_KEY=your_actual_api_key_here

# Or create a .env file in each app directory
echo "GOOGLE_SPEECH_API_KEY=your_actual_api_key_here" > speech-to-text-app/.env
echo "GOOGLE_SPEECH_API_KEY=your_actual_api_key_here" > integrated-app/.env
```

#### Method 2: Direct Code Replacement (Not Recommended for Production)
Edit `index.js` in each app and replace `'YOUR_API_KEY_HERE'` with your actual API key.

#### Method 3: Command Line
```bash
GOOGLE_SPEECH_API_KEY=your_actual_api_key_here npm start
```

### 3. Run the Applications

You have multiple options to run the application:

#### Option 1: Integrated Application (Recommended)
```bash
cd integrated-app
npm start
```
Then open `http://localhost:3000` in your browser

#### Option 2: Separate Applications
```bash
# Terminal 1 - Speech to Text
cd speech-to-text-app
npm start

# Terminal 2 - Text to Sign
cd text-to-sign-app
npm start

# Terminal 3 - Integrated App
cd integrated-app
npm start
```

## 📁 Project Structure

```
speechto/
├── speech-to-text-app/          # Speech recognition service
│   ├── index.js                # Main server file
│   ├── package.json
│   └── public/
│       └── index.html          # Speech interface
├── text-to-sign-app/           # Text to ASL conversion
│   ├── index.js                # Main server file
│   ├── package.json
│   └── public/
│       └── index.html          # 3D avatar interface
└── integrated-app/             # Full integrated application
    ├── index.js               # Main server file
    ├── package.json
    └── public/
        └── index.html         # Complete interface
```

## 🎮 Usage

1. **Start Recording**: Click the "Start Recording" button to begin capturing speech
2. **Speak**: Talk clearly into your microphone
3. **View Results**: 
   - Text appears in real-time in the transcript area
   - 3D avatar simultaneously performs ASL hand signs
4. **Control Avatar**: Use the avatar controls to:
   - Toggle rotation on/off
   - Reset camera view
   - Adjust animation speed
5. **Clear Text**: Click "Clear Text" to reset everything

## 🔧 Controls

### Recording Controls
- **Start Recording**: Begin speech capture
- **Stop Recording**: End speech capture
- **Clear Text**: Clear all text and reset avatar

### Avatar Controls
- **Toggle Rotation**: Start/stop hand rotation
- **Reset View**: Reset camera position
- **Speed Up**: Increase animation speed
- **Slow Down**: Decrease animation speed

## 🛠️ Technical Details

### Architecture
- **Speech-to-Text App**: Node.js server with Google Cloud Speech API
- **Text-to-Sign App**: ASL letter mapping and 3D visualization
- **Integrated App**: Combines both functionalities in single interface

### Technologies Used
- **Backend**: Node.js, Express, Socket.io
- **Speech Recognition**: Google Cloud Speech API
- **3D Graphics**: Three.js
- **Real-time Communication**: WebSockets (Socket.io)

### ASL Implementation
The application supports all 26 letters of the English alphabet mapped to their corresponding ASL hand configurations. Each letter has specific finger positions and thumb orientations that accurately represent the ASL signs.

## 🔒 Security Notes

- Never commit your API keys to version control
- Use environment variables or secure configuration management for production
- Restrict API key usage to your specific IP addresses/domains in Google Cloud Console
- The application runs locally by default - configure proper security for production deployment

## 🐛 Troubleshooting

### Common Issues

1. **Microphone Access**: Ensure browser has microphone permissions
2. **API Key Error**: Verify Google Cloud Speech API key is correctly configured
3. **Audio Issues**: Check microphone hardware and browser audio settings
4. **3D Rendering**: Ensure browser supports WebGL and graphics drivers are updated

### Error Messages
- "Speech recognition error": Check internet connection and API key configuration
- "Recording error": Verify microphone permissions and hardware
- "Avatar not loading": Check WebGL support and browser compatibility

## 🚀 Deployment

For production deployment:
1. Set up proper HTTPS (required for microphone access)
2. Configure secure API key management
3. Set up proper CORS origins
4. Consider using a reverse proxy (nginx)
5. Implement proper authentication and authorization

## 📄 License

This project is for educational and demonstration purposes. Please ensure compliance with Google Cloud API terms of service and any applicable regulations for speech recognition and assistive technology.

## 🤝 Contributing

Feel free to submit issues and enhancement requests. Key areas for improvement:
- Additional ASL signs beyond alphabet letters
- Multiple hand poses for complex words
- Facial expressions for complete ASL representation
- Multi-language support
- Mobile optimization

## 📞 Support

For issues with:
- Google Cloud Speech API: Check Google Cloud documentation
- Three.js rendering: Review Three.js documentation
- Node.js server: Check Node.js and Express documentation