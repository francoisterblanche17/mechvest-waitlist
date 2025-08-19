const express = require('express');
const nodemailer = require('nodemailer');
const path = require('path');
const multer = require('multer');
require('dotenv').config();

const app = express();
const upload = multer(); // handles multipart/form-data

// Serve static files from public folder
app.use(express.static('public'));

// Serve index.html at root
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Handle waitlist form submission
app.post('/api/waitlist', upload.none(), async (req, res) => {
  console.log('Headers:', req.headers['content-type']);
  console.log('Incoming form data:', req.body);

  if (!req.body || typeof req.body !== 'object') {
    return res.status(400).json({ success: false, message: 'Invalid form submission' });
  }

  const { name, email } = req.body;

  if (!name || !email) {
    return res.status(400).json({ success: false, message: 'Missing name or email' });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.mechvest.co.za',
      port: 587,
      secure: false, // TLS
      auth: {
        user: process.env.EMAIL_USER, // news@mechvest.co.za
        pass: process.env.EMAIL_PASS  // King_Dom_123
      },
      tls: {
        rejectUnauthorized: false // helps with self-signed certs
      }
    });

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: 'news@mechvest.co.za',
      replyTo: email,
      subject: 'New Waitlist Signup',
      text: `Name: ${name}\nEmail: ${email}`
    });

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      replyTo: 'news@mechvest.co.za',
      subject: 'Your MechVest Trading Tips PDF',
      text: `Hi ${name},\n\nThanks for joining MechVest! Attached is your free Trading Tips PDF.\n\nRegards,\nThe MechVest Team`,
      attachments: [
        {
          filename: 'TradingTips.pdf',
          path: path.join(__dirname, 'public', 'TradingTips.pdf')
        }
      ]
    });

    res.json({ success: true });
  } catch (error) {
    console.error('Email error:', error);
    res.status(500).json({ success: false, message: 'Email failed' });
  }
});

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));