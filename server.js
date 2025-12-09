const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Mongo connection is optional: if URI is not set or fails, API will still work with fallback data.
const MONGO_URI = process.env.MONGO_URI || '';
let dbConnected = false;

if (MONGO_URI) {
  mongoose
    .connect(MONGO_URI)
    .then(() => {
      dbConnected = true;
      console.log('MongoDB connected');
    })
    .catch((err) => {
      console.error('Mongo error:', err.message);
      console.log('MongoDB connection failed. Using in-memory fallback data.');
    });
} else {
  console.log('No MONGO_URI provided. Using in-memory fallback data.');
}

const MessageSchema = new mongoose.Schema(
  {
    text: String,
  },
  { timestamps: true }
);

const Message = mongoose.models.Message || mongoose.model('Message', MessageSchema);

// Fallback data if Mongo is not connected
const fallbackMessages = [{ text: 'Hello from MEAN backend (no MongoDB yet)!' }];

app.get('/api/messages', async (req, res) => {
  try {
    if (!dbConnected) {
      return res.json(fallbackMessages);
    }
    const messages = await Message.find().sort({ createdAt: -1 }).lean();
    res.json(messages);
  } catch (err) {
    console.error('GET /api/messages error:', err.message);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

app.post('/api/messages', async (req, res) => {
  try {
    const text = (req.body && req.body.text) || 'Hello from MEAN!';

    if (!dbConnected) {
      const msg = { text };
      fallbackMessages.unshift(msg);
      return res.status(201).json(msg);
    }

    const msg = await Message.create({ text });
    res.status(201).json(msg);
  } catch (err) {
    console.error('POST /api/messages error:', err.message);
    res.status(500).json({ error: 'Failed to create message' });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log('Server running on http://localhost:' + PORT);
});
