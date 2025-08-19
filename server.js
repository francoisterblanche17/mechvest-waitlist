const express = require('express');
const nodemailer = require('nodemailer');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.post('/api/waitlist', async (req, res) => {
  const { name, email } = req.body;

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    // Send to MechVest
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: 'news@mechvest.co.za',
      subject: 'New Waitlist Signup',
      text: `Name: ${name}\nEmail: ${email}`
    });

    // Send to user
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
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
    console.error(error);
    res.json({ success: false, message: 'Email failed' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));