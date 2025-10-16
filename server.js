// server.js - Node.js backend (Express) with Firebase Storage + OpenAI chat endpoint
const express = require('express');
const multer = require('multer');
const admin = require('firebase-admin');
const path = require('path');
const fs = require('fs');
const { Configuration, OpenAIApi } = require('openai');

const app = express();
app.use(express.json());
app.use(express.static('public'));

// ---- Firebase admin init ----
// Put your service account JSON as serviceAccountKey.json in project root
if (!fs.existsSync('./serviceAccountKey.json')) {
  console.warn('Warning: ./serviceAccountKey.json not found. Firebase admin will not initialize until you add it.');
} else {
  admin.initializeApp({
    credential: admin.credential.cert(require('./serviceAccountKey.json')),
    storageBucket: process.env.FIREBASE_BUCKET || undefined
  });
}
const bucket = admin?.storage?.bucket();

// ---- Multer setup ----
const upload = multer({ storage: multer.memoryStorage() });

// ---- OpenAI init ----
const configuration = new Configuration({ apiKey: process.env.OPENAI_API_KEY });
const openai = new OpenAIApi(configuration);

// Health
app.get('/health', (req, res) => res.json({ ok: true }));

// Upload endpoint (protected by simple admin token header for demo)
app.post('/api/upload', upload.single('file'), async (req, res) => {
  try {
    const token = req.headers['x-admin-token'];
    if (token !== process.env.ADMIN_UPLOAD_TOKEN) return res.status(401).json({ error: 'Unauthorized' });
    const file = req.file;
    const title = req.body.title || file.originalname;
    if (!file) return res.status(400).json({ error: 'No file' });

    if (!bucket) {
      // If Firebase not configured, return a simple signed URL-like response (not hosted)
      return res.json({ url: 'data:placeholder', title });
    }

    const gcsName = `notes/${Date.now()}_${file.originalname}`;
    const fileRef = bucket.file(gcsName);
    await fileRef.save(file.buffer, { metadata: { contentType: file.mimetype } });
    const publicUrl = `https://storage.googleapis.com/${bucket.name}/${gcsName}`;

    const db = admin.firestore();
    await db.collection('files').add({ title, name: file.originalname, url: publicUrl, uploadedAt: admin.firestore.FieldValue.serverTimestamp() });
    res.json({ url: publicUrl, title });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Upload failed' });
  }
});

// List files
app.get('/api/files', async (req, res) => {
  try {
    if (!admin.apps.length) {
      // fallback: return nothing
      return res.json({ files: [] });
    }
    const db = admin.firestore();
    const snap = await db.collection('files').orderBy('uploadedAt', 'desc').get();
    const files = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    res.json({ files });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'List failed' });
  }
});

// Chat endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const message = req.body.message || '';
    if (!message) return res.status(400).json({ error: 'No message' });

    const completion = await openai.createChatCompletion({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'तू Parbhani Agri Eng मदतीचा सहायक आहेस. मराठीत उत्तर दे.' },
        { role: 'user', content: message }
      ],
      temperature: 0.2,
      max_tokens: 800,
    });

    const reply = completion.data.choices?.[0]?.message?.content || 'माफ करा, उत्तर मिळाले नाही.';
    res.json({ reply });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Chat failed' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Server running on', PORT));
