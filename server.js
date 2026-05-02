const express = require('express');
const mongoose = require('mongoose');
const { nanoid } = require('nanoid');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/url_shortener';
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;

mongoose
  .connect(MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });

const urlSchema = new mongoose.Schema(
  {
    longUrl: { type: String, required: true },
    shortCode: { type: String, required: true, unique: true, index: true },
    clicks: { type: Number, default: 0 }
  },
  { timestamps: true }
);

const Url = mongoose.model('Url', urlSchema);

function isValidUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

app.get('/', (req, res) => {
  res.json({ message: 'URL Shortener API is running' });
});

app.post('/shorten', async (req, res) => {
  try {
    const { longUrl } = req.body;

    if (!longUrl || !isValidUrl(longUrl)) {
      return res.status(400).json({ error: 'Please provide a valid http/https URL' });
    }

    let existing = await Url.findOne({ longUrl });
    if (existing) {
      return res.json({
        longUrl: existing.longUrl,
        shortCode: existing.shortCode,
        shortUrl: `${BASE_URL}/${existing.shortCode}`
      });
    }

    const shortCode = nanoid(7);
    const created = await Url.create({ longUrl, shortCode });

    return res.status(201).json({
      longUrl: created.longUrl,
      shortCode: created.shortCode,
      shortUrl: `${BASE_URL}/${created.shortCode}`
    });
  } catch (error) {
    console.error('Create short URL error:', error.message);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/:shortCode', async (req, res) => {
  try {
    const { shortCode } = req.params;
    const found = await Url.findOne({ shortCode });

    if (!found) {
      return res.status(404).json({ error: 'Short URL not found' });
    }

    found.clicks += 1;
    await found.save();

    return res.redirect(found.longUrl);
  } catch (error) {
    console.error('Redirect error:', error.message);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at ${BASE_URL}`);
});
