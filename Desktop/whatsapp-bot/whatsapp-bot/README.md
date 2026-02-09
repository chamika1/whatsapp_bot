# 🤖 WhatsApp Gemini Bot

A powerful WhatsApp bot powered by Google's Gemini AI that can chat naturally in Sinhala, English, and Singlish while providing advanced features like image analysis, PDF processing, and more!

[![Node.js](https://img.shields.io/badge/Node.js-v18+-green.svg)](https://nodejs.org/)
[![License](https://img.shields.io/badge/License-ISC-blue.svg)](LICENSE)

## ✨ Features

### 💬 **Natural Conversations**
- Chat in **Sinhala**, **English**, or **Singlish** (mix of both)
- Friendly personality with casual Sri Lankan slang
- Maintains conversation history for context-aware responses
- Uses Gemini 2.5 Flash for intelligent conversations

### 📸 **Image Analysis**
- Upload any image and get detailed descriptions
- Ask specific questions about images
- Supports JPG, PNG, and other common formats
- Powered by Gemini 2.5 Flash vision capabilities

### 📄 **PDF Processing**
- Upload PDF documents (up to 30,000 characters)
- Get intelligent summaries in casual Sinhala/English
- Perfect for quickly understanding long documents

### 🎨 **Image Generation & Editing** _(Coming Soon)_
- Generate images from text descriptions
- Edit existing images with text commands
- Powered by Google's Imagen 4.0 _(Currently under development)_

### 🎤 **Voice Messages** _(Planned Feature)_
- Voice transcription support coming soon

---

## 🚀 Quick Start

### Prerequisites

Before you begin, ensure you have:
- **Node.js** v18 or higher installed ([Download](https://nodejs.org/))
- A **Google Gemini API Key** ([Get it here](https://makersuite.google.com/app/apikey))
- A WhatsApp account

### Installation

1. **Clone or download this repository**
   ```bash
   cd whatsapp-bot
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up your environment variables**
   - Open the `.env` file
   - Add your Gemini API key:
     ```env
     GEMINI_API_KEY=your_api_key_here
     ```

4. **Start the bot**
   ```bash
   npm start
   ```

5. **Scan the QR code**
   - A QR code will appear in your terminal
   - Open WhatsApp on your phone
   - Go to **Settings** → **Linked Devices** → **Link a Device**
   - Scan the QR code from your terminal

6. **You're all set!** 🎉
   - Send a message to your WhatsApp account
   - The bot will respond automatically

---

## 📖 Usage Guide

### Commands

| Command | Description |
|---------|-------------|
| `/clear` | Clear your chat history and start fresh |

### How to Use Features

#### 💬 **Chat Normally**
Just send any text message:
```
You: Hey machan, mona hodata?
Bot: Aiye! Mama Mokak karanna one kiyanwada? 😊
```

#### 📸 **Analyze Images**
Send an image with or without a caption:
```
[Send image]
Caption (optional): මේකේ මොනවද තියෙන්නේ?
```

The bot will analyze and describe the image in detail.

#### 📄 **Process PDFs**
Simply send a PDF file as a document:
```
[Send PDF file]
```

The bot will read it and provide a summary.

#### 🎨 **Generate Images** _(Feature Currently Disabled)_
```
You: එක cat එකක් image එකක් හදපං
Bot: [Will generate an image of a cat]
```

#### ✏️ **Edit Images** _(Feature Currently Disabled)_
```
1. Send an image (the bot analyzes it)
2. Send edit instructions: "red background එකක් දාපං"
Bot: [Will edit the image with a red background]
```

---

## 🛠️ Technical Details

### Dependencies

```json
{
  "whatsapp-web.js": "^1.34.6",      // WhatsApp Web API
  "@google/generative-ai": "^0.1.3",  // Gemini AI SDK
  "@google/genai": "^0.7.0",          // Gemini Image AI SDK
  "qrcode-terminal": "^0.12.0",       // QR code display
  "axios": "^1.6.5",                  // HTTP requests
  "dotenv": "^16.3.1",                // Environment variables
  "pdf-parse": "^1.1.1",              // PDF parsing
  "sharp": "^0.33.0"                  // Image processing
}
```

### AI Models Used

- **Gemini 2.5 Flash** - Chat, image analysis, PDF processing
- **Imagen 4.0** - Image generation and editing _(Coming soon)_

### Architecture

```
┌─────────────────┐
│  WhatsApp User  │
└────────┬────────┘
         │
         ▼
┌─────────────────────────┐
│  whatsapp-web.js Client │
│   (QR Authentication)    │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│   Message Handler        │
│  - Text Messages         │
│  - Images (analyze/edit) │
│  - PDFs                  │
│  - Commands (/clear)     │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────────────────┐
│         Gemini AI Services          │
│  ┌──────────────────────────────┐   │
│  │  Gemini 2.5 Flash (Chat)     │   │
│  │  Gemini 2.5 Flash (Vision)   │   │
│  │  Imagen 4.0 (Coming Soon)    │   │
│  └──────────────────────────────┘   │
└─────────────────────────────────────┘
```

### Chat History Management

- Each user has an individual conversation history
- Stores last 30 messages per user
- System prompt included for consistent personality
- History cleared with `/clear` command

---

## ⚙️ Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `GEMINI_API_KEY` | Your Google Gemini API key | ✅ Yes |

### Puppeteer Configuration

The bot runs with optimized Puppeteer settings for server deployment:
- Headless mode enabled
- Sandboxing disabled for compatibility
- GPU acceleration disabled for stability

---

## 📝 Development

### Running in Development Mode

```bash
npm run dev
```

This uses `nodemon` to auto-restart on file changes.

### Project Structure

```
whatsapp-bot/
├── bot.js              # Main bot logic
├── package.json        # Dependencies and scripts
├── .env               # Environment variables (API keys)
├── README.md          # This file
└── .wwebjs_auth/      # WhatsApp session data (auto-generated)
```

### Key Functions

| Function | Purpose |
|----------|---------|
| `getChatHistory(userId)` | Retrieve user's conversation history |
| `addToHistory(userId, role, content)` | Add message to history |
| `analyzeImage(imageBuffer, userPrompt)` | Analyze image with Gemini Vision |
| `processPDF(pdfBuffer)` | Extract and summarize PDF content |
| `chatWithGemini(userId, message)` | Send message to Gemini for response |
| `generateImage(prompt)` | Generate image from text _(Coming Soon)_ |
| `editImage(originalBuffer, editPrompt)` | Edit image with instructions _(Coming Soon)_ |

---

## 🔒 Security & Privacy

- **API Keys**: Never commit your `.env` file to version control
- **Session Data**: WhatsApp session is stored locally in `.wwebjs_auth/`
- **Chat History**: Stored only in memory (RAM) - clears on restart
- **User Data**: No data is sent to external servers except Google Gemini API

### Best Practices

1. Keep your `.env` file secure
2. Don't share your Gemini API key
3. Use `/clear` command to delete your chat history
4. Run on a trusted server for 24/7 operation

---

## 🐛 Troubleshooting

### QR Code Not Appearing
```bash
# Clear WhatsApp session and restart
rm -rf .wwebjs_auth/
npm start
```

### Authentication Failed
- Make sure you're scanning the QR code within 20 seconds
- Check your internet connection
- Try clearing browser cache and restart

### API Key Issues
```bash
# Verify your .env file
cat .env
# Should show: GEMINI_API_KEY='your_key_here'
```

### Image/PDF Processing Errors
- Ensure the Gemini API key has proper permissions
- Check file size (PDFs limited to ~30,000 characters)
- Verify image format is supported (JPG, PNG, etc.)

### Bot Not Responding
```bash
# Check if bot is running
# Look for: ✅ Bot ready machan! 🔥

# Restart the bot
npm start
```

---

## 🌟 Roadmap

- [x] Natural chat in Sinhala/English/Singlish
- [x] Image analysis
- [x] PDF processing
- [ ] Image generation (Imagen 4.0 integration)
- [ ] Image editing (Imagen 4.0 integration)
- [ ] Voice message transcription
- [ ] Multi-language support expansion
- [ ] Database for persistent chat history
- [ ] Web dashboard for bot management

---

## 📜 License

ISC License - Feel free to use and modify!

---

## 🤝 Contributing

Contributions are welcome! Feel free to:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

---

## 💡 Support

Having issues? Here's how to get help:

1. **Check the troubleshooting section above**
2. **Review your API key configuration**
3. **Check the console logs for error messages**
4. **Ensure all dependencies are installed**: `npm install`

---

## 📞 Contact

For questions or suggestions, feel free to reach out!

---

## ⚡ Pro Tips

- Use short, clear prompts for best AI responses
- Image analysis works better with high-quality images
- PDFs should be text-based (not scanned images) for best results
- Use `/clear` periodically to optimize performance
- The bot responds faster to shorter messages

---

**Made with ❤️ using Google Gemini AI**

*Enjoy chatting with your intelligent WhatsApp assistant! 🚀*
