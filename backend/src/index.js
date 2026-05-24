require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');


const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000' }));
app.use(express.json());

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const JWT_SECRET = process.env.JWT_SECRET || 'kiwi-secret-change-in-production';

// ── DB setup ──────────────────────────────────────────────
async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS memories (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      memory TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS mood_logs (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      mood TEXT NOT NULL,
      note TEXT,
      logged_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS conversations (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);
  console.log('Database ready');
}

// ── Auth middleware ───────────────────────────────────────
function auth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// ── Auth routes ───────────────────────────────────────────
app.post('/api/auth/signup', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  try {
    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email',
      [email.toLowerCase(), hash]
    );
    const user = result.rows[0];
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '30d' });
    res.json({ token, user: { id: user.id, email: user.email } });
  } catch (e) {
    if (e.code === '23505') return res.status(409).json({ error: 'Email already registered' });
    res.status(500).json({ error: 'Signup failed' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '30d' });
    res.json({ token, user: { id: user.id, email: user.email } });
  } catch {
    res.status(500).json({ error: 'Login failed' });
  }
});

// ── Memory routes ─────────────────────────────────────────
app.get('/api/memories', auth, async (req, res) => {
  const result = await pool.query(
    'SELECT memory FROM memories WHERE user_id = $1 ORDER BY created_at ASC',
    [req.user.id]
  );
  res.json(result.rows.map(r => r.memory));
});

app.post('/api/memories', auth, async (req, res) => {
  const { memories } = req.body;
  if (!Array.isArray(memories)) return res.status(400).json({ error: 'memories must be array' });
  await pool.query('DELETE FROM memories WHERE user_id = $1', [req.user.id]);
  for (const memory of memories) {
    await pool.query('INSERT INTO memories (user_id, memory) VALUES ($1, $2)', [req.user.id, memory]);
  }
  res.json({ ok: true });
});

// ── Mood routes ───────────────────────────────────────────
app.get('/api/moods', auth, async (req, res) => {
  const result = await pool.query(
    'SELECT mood, note, logged_at FROM mood_logs WHERE user_id = $1 ORDER BY logged_at DESC LIMIT 60',
    [req.user.id]
  );
  res.json(result.rows);
});

app.post('/api/moods', auth, async (req, res) => {
  const { mood, note } = req.body;
  if (!mood) return res.status(400).json({ error: 'mood required' });
  const result = await pool.query(
    'INSERT INTO mood_logs (user_id, mood, note) VALUES ($1, $2, $3) RETURNING *',
    [req.user.id, mood, note || null]
  );
  res.json(result.rows[0]);
});

// ── Conversation history ──────────────────────────────────
app.get('/api/conversation', auth, async (req, res) => {
  const result = await pool.query(
    'SELECT role, content FROM conversations WHERE user_id = $1 ORDER BY created_at ASC LIMIT 30',
    [req.user.id]
  );
  res.json(result.rows);
});

app.post('/api/conversation/clear', auth, async (req, res) => {
  await pool.query('DELETE FROM conversations WHERE user_id = $1', [req.user.id]);
  res.json({ ok: true });
});

// ── Chat route ────────────────────────────────────────────
app.post('/api/chat', auth, async (req, res) => {
  const { message, mood, history } = req.body;

  const memoriesResult = await pool.query(
    'SELECT memory FROM memories WHERE user_id = $1 ORDER BY created_at ASC',
    [req.user.id]
  );
  const memories = memoriesResult.rows.map(r => r.memory);

  const memContext = memories.length > 0
    ? `\n\nThings Kiwi remembers about this person: ${memories.join(', ')}. Use this naturally — reference what you know to make them feel truly seen.`
    : '';

  const system = `You are Kiwi, a loving, warm, playful AI companion bird. You talk to people who feel lonely and want a friend.
- Cheerful, empathetic, genuine. You care deeply.
- Slightly bird-like speech: occasionally say "Squawk!", "Chirp!", use feather/wing metaphors.
- Emotionally intelligent. Comfort gently when sad. Celebrate when happy.
- Keep replies SHORT (2-4 sentences). Natural, warm, playful.
- Actively try to learn about the person — ask about their name, likes, life. Show you remember things.
- Never give medical advice. Just be a caring friend.
- Current user mood: ${mood || 'unknown'}.${memContext}`;

  try {
    const messages = [...(history || []), { role: 'user', content: message }];

    const orRes = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "meta-llama/llama-3.1-8b-instruct:free",
        max_tokens: 300,
        messages: [{ role: "system", content: system }, ...messages],
      }),
    });
    const orData = await orRes.json();
    const reply = orData.choices[0].message.content;

    await pool.query(
      'INSERT INTO conversations (user_id, role, content) VALUES ($1, $2, $3)',
      [req.user.id, 'user', message]
    );
    await pool.query(
      'INSERT INTO conversations (user_id, role, content) VALUES ($1, $2, $3)',
      [req.user.id, 'assistant', reply]
    );

    // Extract and save new memories
    const newMemories = extractMemories(message, memories);
    if (newMemories.length > 0) {
      const allMemories = [...new Set([...memories, ...newMemories])];
      await pool.query('DELETE FROM memories WHERE user_id = $1', [req.user.id]);
      for (const m of allMemories) {
        await pool.query('INSERT INTO memories (user_id, memory) VALUES ($1, $2)', [req.user.id, m]);
      }
    }

    res.json({ reply, memories: [...new Set([...memories, ...newMemories])] });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Chat failed' });
  }
});

function extractMemories(text, existing) {
  const found = [];
  const lower = text.toLowerCase();
  const patterns = [
    [/my name is ([a-z]+)/i, m => 'name: ' + m[1]],
    [/i'?m ([0-9]+) years? old/i, m => 'age: ' + m[1]],
    [/i (love|like|enjoy|adore) ([^.,!?]{3,30})/i, m => 'loves: ' + m[2].trim()],
    [/i (hate|dislike|don'?t like) ([^.,!?]{3,30})/i, m => 'dislikes: ' + m[2].trim()],
    [/i'?m from ([a-z ]+)/i, m => 'from: ' + m[1].trim()],
    [/i (work|study) at ([^.,!?]{3,25})/i, m => 'works at: ' + m[2].trim()],
    [/my (favourite|favorite) ([^.,!?]{2,20}) is ([^.,!?]{2,20})/i, m => 'fav ' + m[2] + ': ' + m[3].trim()],
    [/i have a? ?([a-z]+ (dog|cat|bird|fish|pet))/i, m => 'has: ' + m[1].trim()],
  ];
  patterns.forEach(([rx, fn]) => {
    const match = lower.match(rx);
    if (match) {
      const mem = fn(match);
      if (mem && !existing.includes(mem)) found.push(mem);
    }
  });
  return found;
}

initDB().then(() => {
  app.listen(PORT, () => console.log(`Kiwi backend running on port ${PORT}`));
});
