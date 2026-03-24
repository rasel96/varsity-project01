const express = require('express');
const multer = require('multer');
const cors = require('cors');
const axios = require('axios');
const fs = require('fs');
const pdf = require('pdf-parse');

const app = express();
const port = 3001;

// Allow All Origins (CORS)
app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
  }),
);

const upload = multer({ dest: 'uploads/' });

app.post('/analyze', upload.single('paper'), async (req, res) => {
  // Give AI 2 minutes to process
  req.setTimeout(120000);

  console.log('1. File received:', req.file.originalname);

  // NEW: Capture Email
  const userEmail = req.body.email;
  console.log('   User Email:', userEmail);

  let hasReplied = false;

  try {
    const dataBuffer = fs.readFileSync(req.file.path);
    const pdfData = await pdf(dataBuffer);
    const extractedText = pdfData.text;

    console.log('2. Text extracted. Sending to n8n...');

    const n8nUrl = 'https://server3.automationlearners.pro/webhook/analyze';

    // NEW: Send text AND email to n8n
    const n8nResponse = await axios.post(n8nUrl, {
      text: extractedText,
      email: userEmail,
    });

    console.log('3. AI Answer received!');

    // Handle n8n Data
    let n8nData = n8nResponse.data;
    if (Array.isArray(n8nData) && n8nData.length > 0) n8nData = n8nData[0];

    const summaryText =
      n8nData.output || n8nData.text || JSON.stringify(n8nData);

    // Send Response
    res.json({ summary: summaryText });
    hasReplied = true;
    console.log('4. Response sent to browser!');

    // Cleanup
    try {
      fs.unlinkSync(req.file.path);
    } catch (e) {}
  } catch (error) {
    console.error('Error:', error.message);
    if (!hasReplied)
      res.status(500).json({ summary: 'Error: ' + error.message });
  }
});

// Listen on 0.0.0.0
app.listen(port, '0.0.0.0', () => {
  console.log(`Backend running at http://127.0.0.1:${port}`);
});
