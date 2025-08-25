const express = require('express');
const nodemailer = require('nodemailer');
const path = require('path');
const multer = require('multer');
const cors = require('cors'); // Add this
require('dotenv').config();

const app = express();
app.use(cors()); // Add this to allow cross-origin requests
const upload = multer();

// Middleware to parse form data
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true })); // For form submissions
app.use(express.json()); // For JSON submissions (if AJAX is used later)

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.post('/api/waitlist', upload.none(), async (req, res) => {
  console.log('Received POST to /api/waitlist');
  console.log('Headers:', req.headers['content-type']);
  console.log('Body:', req.body);

  if (!req.body || typeof req.body !== 'object') {
    console.error('Invalid form submission');
    return res.status(400).json({ success: false, message: 'Invalid form submission' });
  }

  const { name = 'User', email } = req.body;

  if (!email) {
    console.error('Missing email');
    return res.status(400).json({ success: false, message: 'Email is required' });
  }

  try {
    const pdfPath = path.join(__dirname, 'public', 'TradingTips.pdf');
    console.log('PDF exists:', require('fs').existsSync(pdfPath));

    const transporter = nodemailer.createTransport({
      host: 'smtp.mechvest.co.za',
      port: 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      },
      tls: { rejectUnauthorized: false }
    });

    // Verify SMTP connection
    await transporter.verify();

    // Email to MechVest
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: 'news@mechvest.co.za',
      replyTo: email,
      subject: 'New Waitlist Signup',
      text: `Name: ${name}\nEmail: ${email}`
    });

    // Email to user with PDF
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      replyTo: 'news@mechvest.co.za',
      subject: 'Your MechVest Trading Tips PDF',
      text: `Hi ${name},\n\nThanks for joining MechVest! Attached is your free Trading Tips PDF.\n\nRegards,\nThe MechVest Team`,
      attachments: [
        {
          filename: 'TradingTips.pdf',
          path: pdfPath
        }
      ]
    });

    console.log('Emails sent successfully');
    res.json({ success: true });
  } catch (error) {
    console.error('Email error:', error);
    res.status(500).json({ success: false, message: 'Failed to send email', error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));