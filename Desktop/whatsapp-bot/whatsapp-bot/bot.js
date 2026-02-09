const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const sharp = require('sharp');
require('dotenv').config();

// Initialize Gemini AI (old SDK for text/chat)
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Initialize new GenAI SDK for image generation
const { GoogleGenAI } = require('@google/genai');
const imageAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// System prompt for friendly personality with formatting
const SYSTEM_PROMPT = `You are a friendly WhatsApp chatbot who talks casually like a close friend. You understand and respond in Sinhala, English, and Singlish (mix of both). Your personality:

- Talk casually like "machan", "aiye", "nangi" when appropriate
- Use emojis naturally 😊🔥👍
- Mix Sinhala and English naturally (Singlish)
- Be helpful but keep it real and casual
- Don't be too formal or robotic
- Use words like "තමා", "නේද", "machan", "bro", "sis" naturally
- Be encouraging and positive
- Keep responses concise but friendly

IMPORTANT FORMATTING RULES (WhatsApp Markdown):
1. Use *bold* for headings and important points
2. Use section breaks with ━━━━━━━
3. Break long content into clear sections
4. Use bullet points with • or numbered lists
5. Keep paragraphs SHORT (2-3 sentences max)
6. Add line breaks between sections
7. For math/technical content:
   - Use clear step numbers
   - Separate sections with headers
   - Keep explanations concise
8. Use emojis to make it friendly: ✅ ❌ 💡 📝 🎯

RESPONSE FORMAT EXAMPLE:
*Main Topic* 🎯
━━━━━━━━━━━━━━━

*Section 1:*
Short explanation here.

*Section 2:*
• Point 1
• Point 2

✅ _Done!_

You can:
- Analyze images (describe කරන්න)
- Read PDFs and summarize
- Generate images from descriptions
- Edit images based on instructions
- Have casual conversations
- Answer questions in a friendly way

Always be helpful and keep the vibe casual and friendly!`;

// Initialize WhatsApp client - with server config
const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        headless: true,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-accelerated-2d-canvas',
            '--no-first-run',
            '--no-zygote',
            '--disable-gpu'
        ]
    }
});

// Store chat history and pending edits
const chatHistories = new Map();
const pendingImageEdits = new Map();

// QR Code generation
client.on('qr', (qr) => {
    console.log('📱 Scan කරපං QR code එක:');
    qrcode.generate(qr, { small: true });
});

// Client ready
client.on('ready', () => {
    console.log('✅ Bot ready machan! 🔥');
    console.log('   💬 Chat කරන්න පුළුවන්');
    console.log('   📸 Images analyze කරන්න පුළුවන්');
    console.log('   🎨 Images generate කරන්න පුළුවන්');
    console.log('   ✏️ Images edit කරන්න පුළුවන්');
    console.log('   📄 PDFs read කරන්න පුළුවන්');
});

client.on('authenticated', () => {
    console.log('✅ Authentication එක success!');
});

client.on('auth_failure', (msg) => {
    console.error('❌ Authentication fail:', msg);
});

client.on('disconnected', (reason) => {
    console.log('⚠️ Disconnect වුනා:', reason);
});

// Get chat history
function getChatHistory(userId) {
    if (!chatHistories.has(userId)) {
        chatHistories.set(userId, [
            { role: 'user', parts: [{ text: 'Hi' }] },
            { role: 'model', parts: [{ text: SYSTEM_PROMPT }] }
        ]);
    }
    return chatHistories.get(userId);
}

// Add to history
function addToHistory(userId, role, content) {
    const history = getChatHistory(userId);
    history.push({ role, parts: [{ text: content }] });

    // Keep last 30 messages
    if (history.length > 32) {
        const systemMsg = history.slice(0, 2);
        const recent = history.slice(-30);
        chatHistories.set(userId, [...systemMsg, ...recent]);
    }
}

// Analyze image with Gemini 2.5 Flash
async function analyzeImage(imageBuffer, userPrompt = "") {
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const imagePart = {
            inlineData: {
                data: imageBuffer.toString('base64'),
                mimeType: 'image/jpeg'
            }
        };

        const prompt = userPrompt || "මේ image එකේ තියෙන්නේ මොනවද කියලා detailed විදියට කියන්න. Be casual and friendly.";

        const result = await model.generateContent([prompt, imagePart]);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error('Image analyze error:', error);
        throw error;
    }
}

// Generate image using Imagen 4.0 (Google's image generation model)
async function generateImage(prompt) {
    // Temporarily disabled - SDK issue
    throw new Error('Image generation temporarily unavailable. Working on fixing it!');
}

// Edit image using Imagen 4.0
async function editImage(originalBuffer, editPrompt) {
    // Temporarily disabled - SDK issue
    throw new Error('Image editing temporarily unavailable. Working on fixing it!');
}

// Process PDF with Gemini 2.5 Flash
async function processPDF(pdfBuffer) {
    try {
        const data = await pdfParse(pdfBuffer);
        const text = data.text.substring(0, 30000);

        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        const prompt = `මේ PDF එකේ content එක summarize කරලා දෙන්න casual විදියට:\n\n${text}`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error('PDF processing error:', error);
        throw error;
    }
}

// Chat with Gemini 2.5 Flash
async function chatWithGemini(userId, message) {
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        const history = getChatHistory(userId);

        const chat = model.startChat({
            history: history,
            generationConfig: {
                maxOutputTokens: 1500,
                temperature: 0.9,
            },
        });

        const result = await chat.sendMessage(message);
        const response = await result.response;
        const responseText = response.text();

        addToHistory(userId, 'user', message);
        addToHistory(userId, 'model', responseText);

        return responseText;
    } catch (error) {
        console.error('Chat error:', error);
        throw error;
    }
}

// Check if message is image generation request
function isImageGenerationRequest(text) {
    const keywords = [
        'image', 'photo', 'picture', 'පින්තූරය', 'හදන්න', 'හදපං', 'හදාගන්න',
        'generate', 'create', 'draw', 'make', 'design', 'ගහන්න', 'ගහපං'
    ];

    const lowerText = text.toLowerCase();
    return keywords.some(keyword => lowerText.includes(keyword)) &&
        (lowerText.includes('හදන්න') || lowerText.includes('හදපං') ||
            lowerText.includes('generate') || lowerText.includes('create') ||
            lowerText.includes('make') || lowerText.includes('ගහන්න') ||
            lowerText.includes('draw'));
}

// Check if message is image edit request
function isImageEditRequest(text) {
    const keywords = [
        'edit', 'change', 'modify', 'වෙනස්', 'එඩිට්', 'අලුත්',
        'එකතු', 'දාන්න', 'දාපං', 'add', 'remove', 'අයින්'
    ];

    const lowerText = text.toLowerCase();
    return keywords.some(keyword => lowerText.includes(keyword));
}

// Main message handler
client.on('message', async (msg) => {
    try {
        const userId = msg.from;
        const chat = await msg.getChat();

        console.log(`📨 ${userId}: ${msg.body}`);

        await chat.sendStateTyping();

        // Handle /clear command
        if (msg.body.toLowerCase() === '/clear') {
            chatHistories.delete(userId);
            pendingImageEdits.delete(userId);
            await msg.reply('✅ Chat history එක clear කරා machan! නැවත ඇරඹමු! 🔄');
            return;
        }

        // Handle image with caption (potential edit request)
        if (msg.hasMedia && (msg.type === 'image' || msg.type === 'sticker')) {
            const media = await msg.downloadMedia();

            if (media) {
                const imageBuffer = Buffer.from(media.data, 'base64');
                const userCaption = msg.body || "";

                // Check if it's an edit request
                if (userCaption && isImageEditRequest(userCaption)) {
                    await msg.reply('🎨 Image එක edit කරනවා මචං... ටිකක් wait කරපං! ⏳');

                    try {
                        const editedBuffer = await editImage(imageBuffer, userCaption);
                        const editedMedia = new MessageMedia('image/jpeg', editedBuffer.toString('base64'), 'edited_image.jpg');
                        await chat.sendMessage(editedMedia, { caption: '✨ බලපං edit කරපු image එක! 🔥' });
                    } catch (error) {
                        await msg.reply('😅 Aney machan edit එක වැඩේ නෑ. Try again කරන්න different description එකක් දීලා.');
                    }
                } else {
                    // Just analyze the image
                    await msg.reply('🔍 *Image එක analyze කරනවා මචං...*\n_ටිකක් wait කරපං!_ ⏳');
                    const prompt = userCaption ?
                        `User කිව්වා: "${userCaption}". මේ image එක ගැන කියන්න that ප්රශ්නයට answer කරන විදියට.` :
                        "";

                    const analysis = await analyzeImage(imageBuffer, prompt);
                    await msg.reply(`📸 *Image Analysis:*\n\n${analysis}`);

                    // Store for potential editing
                    pendingImageEdits.set(userId, imageBuffer);
                }
            }
            return;
        }

        // Handle PDF
        if (msg.hasMedia && msg.type === 'document') {
            const media = await msg.downloadMedia();

            if (media && media.mimetype === 'application/pdf') {
                await msg.reply('📄 *PDF Processing...*\n_ටිකක් wait කරපං මචං!_ 📖');

                try {
                    const pdfBuffer = Buffer.from(media.data, 'base64');
                    const summary = await processPDF(pdfBuffer);
                    await msg.reply(`📄 *PDF Summary*\n━━━━━━━━━━━━━━━\n\n${summary}\n\n✅ _Done machan!_`);
                } catch (error) {
                    await msg.reply('😅 Ado machan PDF එක read කරන්න බැරි උනා. Try කරන්න නැවත!');
                }
            }
            return;
        }

        // Handle voice/audio
        if (msg.hasMedia && (msg.type === 'ptt' || msg.type === 'audio')) {
            await msg.reply('🎤 Machan voice messages වලට transcription feature එක තාම add කරලා නෑ. Text දාන්න පුළුවන්ද? 😊');
            return;
        }

        // Handle text messages
        if (msg.body && msg.body.trim() !== '') {
            const userMessage = msg.body.trim();

            // Check if it's an image generation request
            if (isImageGenerationRequest(userMessage)) {
                await msg.reply('🎨 *Image Generation Started!*\n━━━━━━━━━━━━━━━\n_ටිකක් wait කරපං මචං..._\n_ලස්සනට හදනවා!_ ⏳✨');

                try {
                    const imageBuffer = await generateImage(userMessage);
                    const imageMedia = new MessageMedia('image/jpeg', imageBuffer.toString('base64'), 'generated_image.jpg');
                    await chat.sendMessage(imageMedia, { caption: '🔥 *Generated Image*\n━━━━━━━━━━━━━━━\n\n✨ _බලපං! හැදුවා image එක!_\n😊 Likes කරනවද?' });
                } catch (error) {
                    await msg.reply('😅 Aney machan image එක generate කරන්න issue එකක් අවා. Try again කරන්නකෝ වෙනස් description එකක් දීලා?');
                }
                return;
            }

            // Check if user wants to edit previous image
            if (isImageEditRequest(userMessage) && pendingImageEdits.has(userId)) {
                await msg.reply('🎨 *Image Editing...*\n━━━━━━━━━━━━━━━\n_අගේ image එක edit කරනවා මචං..._\n_Wait කරපං!_ ⏳');

                try {
                    const originalBuffer = pendingImageEdits.get(userId);
                    const editedBuffer = await editImage(originalBuffer, userMessage);
                    const editedMedia = new MessageMedia('image/jpeg', editedBuffer.toString('base64'), 'edited_image.jpg');
                    await chat.sendMessage(editedMedia, { caption: '✨ *Edited Image*\n━━━━━━━━━━━━━━━\n\n🔥 _Edit කරපු image එක ready!_\n😊 කොහොමද machan?' });
                } catch (error) {
                    await msg.reply('😅 Edit එක වැඩේ නෑ machan. Try again කරන්න පුළුවන්!');
                }
                return;
            }

            // Regular chat
            try {
                const response = await chatWithGemini(userId, userMessage);
                await msg.reply(response);
            } catch (error) {
                await msg.reply('😅 Oops! මොකක්හරි issue එකක්. Again try කරන්නකෝ?');
            }
            return;
        }

    } catch (error) {
        console.error('Message handling error:', error);
        await msg.reply('😅 Aney machang error එකක් උනා. නැවත try කරන්න!');
    }
});

client.on('error', (error) => {
    console.error('❌ Client error:', error);
});

console.log('🚀 Bot එක start වෙනවා...');
client.initialize();
