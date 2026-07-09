import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { Match, RSVP, MatchType, TeamData } from './src/types';

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const DB_FILE = path.join(process.cwd(), 'matches_db.json');
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:3000';

app.use(express.json());
app.use((req, res, next) => {
  const requestOrigin = req.headers.origin;

  if (requestOrigin === CLIENT_ORIGIN) {
    res.header('Access-Control-Allow-Origin', requestOrigin);
    res.header('Vary', 'Origin');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  }

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Helper to generate IDs
const generateId = () => Math.random().toString(36).substring(2, 11);

// Default seed data
const getInitialData = (): TeamData => {
  return {
    managerPasscode: 'coach123',
    matches: [
      {
        id: 'match-1',
        type: 'match',
        title: 'vs Green Athletic FC',
        date: '2026-07-18',
        time: '18:00',
        location: 'Community Arena, Pitch A',
        playerLimit: 10,
        opponent: 'Green Athletic FC',
        status: 'upcoming',
        createdAt: new Date('2026-07-01T10:00:00Z').toISOString(),
        rsvps: [
          { id: 'r1', playerName: 'Marcus Rashford', status: 'yes', timestamp: new Date('2026-07-02T12:00:00Z').toISOString() },
          { id: 'r2', playerName: 'Bruno Fernandes', status: 'yes', timestamp: new Date('2026-07-02T12:05:00Z').toISOString() },
          { id: 'r3', playerName: 'Kobbie Mainoo', status: 'yes', timestamp: new Date('2026-07-02T12:15:00Z').toISOString() },
          { id: 'r4', playerName: 'Alejandro Garnacho', status: 'yes', timestamp: new Date('2026-07-02T12:30:00Z').toISOString() },
          { id: 'r5', playerName: 'Lisandro Martinez', status: 'yes', timestamp: new Date('2026-07-02T12:45:00Z').toISOString() },
          { id: 'r6', playerName: 'Luke Shaw', status: 'yes', timestamp: new Date('2026-07-02T13:00:00Z').toISOString() },
          { id: 'r7', playerName: 'Diogo Dalot', status: 'yes', timestamp: new Date('2026-07-02T13:10:00Z').toISOString() },
          { id: 'r8', playerName: 'Rasmus Hojlund', status: 'yes', timestamp: new Date('2026-07-02T13:30:00Z').toISOString() },
          { id: 'r9', playerName: 'Harry Maguire', status: 'yes', timestamp: new Date('2026-07-02T14:00:00Z').toISOString() },
          { id: 'r10', playerName: 'Casemiro', status: 'no', timestamp: new Date('2026-07-02T14:15:00Z').toISOString() },
          { id: 'r11', playerName: 'Mason Mount', status: 'yes', timestamp: new Date('2026-07-02T14:30:00Z').toISOString() },
          // Waitlisted players (limit is 10, Casemiro is 'no', so Marcus, Bruno, Kobbie, Alejandro, Lisandro, Luke, Diogo, Rasmus, Harry, Mason = exactly 10).
          // If we add another player, they go to waitlist:
          { id: 'r12', playerName: 'Amad Diallo', status: 'yes', timestamp: new Date('2026-07-02T15:00:00Z').toISOString() },
          { id: 'r13', playerName: 'Christian Eriksen', status: 'yes', timestamp: new Date('2026-07-02T15:30:00Z').toISOString() }
        ]
      },
      {
        id: 'match-2',
        type: 'training',
        title: 'Weekly Tactical Training',
        date: '2026-07-15',
        time: '19:30',
        location: 'Powerleague Central, Turf 3',
        playerLimit: 8,
        status: 'upcoming',
        createdAt: new Date('2026-07-05T09:00:00Z').toISOString(),
        rsvps: [
          { id: 't1', playerName: 'Marcus Rashford', status: 'yes', timestamp: new Date('2026-07-05T10:00:00Z').toISOString() },
          { id: 't2', playerName: 'Bruno Fernandes', status: 'yes', timestamp: new Date('2026-07-05T10:05:00Z').toISOString() },
          { id: 't3', playerName: 'Kobbie Mainoo', status: 'yes', timestamp: new Date('2026-07-05T10:10:00Z').toISOString() },
          { id: 't4', playerName: 'Casemiro', status: 'yes', timestamp: new Date('2026-07-05T10:20:00Z').toISOString() },
          { id: 't5', playerName: 'Christian Eriksen', status: 'no', timestamp: new Date('2026-07-05T10:25:00Z').toISOString() }
        ]
      },
      {
        id: 'match-3',
        type: 'match',
        title: 'vs Oakridge FC (Away)',
        date: '2026-07-04',
        time: '15:00',
        location: 'Oakridge Community Turf',
        playerLimit: 11,
        opponent: 'Oakridge FC',
        status: 'past',
        score: {
          ourScore: 4,
          opponentScore: 2
        },
        createdAt: new Date('2026-06-25T08:00:00Z').toISOString(),
        rsvps: [
          { id: 'p1', playerName: 'Marcus Rashford', status: 'yes', timestamp: new Date('2026-06-25T09:00:00Z').toISOString() },
          { id: 'p2', playerName: 'Rasmus Hojlund', status: 'yes', timestamp: new Date('2026-06-25T09:10:00Z').toISOString() },
          { id: 'p3', playerName: 'Bruno Fernandes', status: 'yes', timestamp: new Date('2026-06-25T09:15:00Z').toISOString() },
          { id: 'p4', playerName: 'Alejandro Garnacho', status: 'yes', timestamp: new Date('2026-06-25T09:30:00Z').toISOString() },
          { id: 'p5', playerName: 'Kobbie Mainoo', status: 'yes', timestamp: new Date('2026-06-25T10:00:00Z').toISOString() }
        ]
      },
      {
        id: 'match-4',
        type: 'match',
        title: 'vs Riverside Athletic',
        date: '2026-06-28',
        time: '10:30',
        location: 'Riverside Park',
        playerLimit: 10,
        opponent: 'Riverside Athletic',
        status: 'past',
        score: {
          ourScore: 1,
          opponentScore: 1
        },
        createdAt: new Date('2026-06-20T08:00:00Z').toISOString(),
        rsvps: [
          { id: 'px1', playerName: 'Harry Maguire', status: 'yes', timestamp: new Date('2026-06-20T09:00:00Z').toISOString() },
          { id: 'px2', playerName: 'Luke Shaw', status: 'yes', timestamp: new Date('2026-06-20T09:15:00Z').toISOString() },
          { id: 'px3', playerName: 'Casemiro', status: 'yes', timestamp: new Date('2026-06-20T09:30:00Z').toISOString() }
        ]
      }
    ]
  };
};

// Database state management
let dbData: TeamData = getInitialData();

const loadDatabase = () => {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      dbData = JSON.parse(raw);
    } else {
      saveDatabase();
    }
  } catch (err) {
    console.error('Error loading database file:', err);
    // fallback to memory
  }
};

const saveDatabase = () => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(dbData, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing database file:', err);
  }
};

loadDatabase();

// API Endpoints

// 1. Get all matches
app.get('/api/matches', (req, res) => {
  res.json(dbData.matches);
});

// 2. Create a match
app.post('/api/matches', (req, res) => {
  const { type, title, date, time, location, playerLimit, opponent } = req.body;
  
  if (!type || !title || !date || !time || !location || !playerLimit) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const newMatch: Match = {
    id: 'match-' + generateId(),
    type,
    title,
    date,
    time,
    location,
    playerLimit: Number(playerLimit),
    opponent: type === 'match' ? opponent : undefined,
    status: 'upcoming',
    rsvps: [],
    createdAt: new Date().toISOString()
  };

  dbData.matches.unshift(newMatch); // add to front
  saveDatabase();
  res.status(201).json(newMatch);
});

// 3. Update a match (score, status, limit, details)
app.put('/api/matches/:id', (req, res) => {
  const { id } = req.params;
  const matchIndex = dbData.matches.findIndex(m => m.id === id);
  if (matchIndex === -1) {
    return res.status(404).json({ error: 'Match not found' });
  }

  const existingMatch = dbData.matches[matchIndex];
  const { type, title, date, time, location, playerLimit, opponent, status, score } = req.body;

  const updatedMatch: Match = {
    ...existingMatch,
    type: type !== undefined ? type : existingMatch.type,
    title: title !== undefined ? title : existingMatch.title,
    date: date !== undefined ? date : existingMatch.date,
    time: time !== undefined ? time : existingMatch.time,
    location: location !== undefined ? location : existingMatch.location,
    playerLimit: playerLimit !== undefined ? Number(playerLimit) : existingMatch.playerLimit,
    opponent: type === 'match' ? opponent : (type === 'training' ? undefined : existingMatch.opponent),
    status: status !== undefined ? status : existingMatch.status,
    score: score !== undefined ? score : existingMatch.score
  };

  dbData.matches[matchIndex] = updatedMatch;
  saveDatabase();
  res.json(updatedMatch);
});

// 4. Delete a match
app.delete('/api/matches/:id', (req, res) => {
  const { id } = req.params;
  const filtered = dbData.matches.filter(m => m.id !== id);
  if (filtered.length === dbData.matches.length) {
    return res.status(404).json({ error: 'Match not found' });
  }
  dbData.matches = filtered;
  saveDatabase();
  res.json({ success: true, id });
});

// 5. RSVP to a match (Submit/Update RSVP)
app.post('/api/matches/:id/rsvp', (req, res) => {
  const { id } = req.params;
  const { playerName, status } = req.body;

  if (!playerName || !status || !['yes', 'no'].includes(status)) {
    return res.status(400).json({ error: 'Player name and status (yes/no) are required.' });
  }

  const match = dbData.matches.find(m => m.id === id);
  if (!match) {
    return res.status(404).json({ error: 'Match not found' });
  }

  // Check if player has already RSVP'd to this match
  const normalizedNewName = playerName.trim().toLowerCase();
  const existingRsvpIndex = match.rsvps.findIndex(
    r => r.playerName.trim().toLowerCase() === normalizedNewName
  );

  if (existingRsvpIndex > -1) {
    // Update existing RSVP but preserve original timestamp if they change yes/no or just update
    // Actually, if they transition from 'no' to 'yes', we should probably give them a new timestamp to represent their actual registration order, OR we can preserve it.
    // Let's reset the timestamp if they change from 'no' to 'yes' so they join the end of the line.
    const oldRsvp = match.rsvps[existingRsvpIndex];
    const shouldResetTimestamp = oldRsvp.status === 'no' && status === 'yes';
    
    match.rsvps[existingRsvpIndex] = {
      ...oldRsvp,
      playerName: playerName.trim(), // preserve casing as entered
      status,
      timestamp: shouldResetTimestamp ? new Date().toISOString() : oldRsvp.timestamp
    };
  } else {
    // Create new RSVP
    const newRsvp: RSVP = {
      id: 'rsvp-' + generateId(),
      playerName: playerName.trim(),
      status,
      timestamp: new Date().toISOString()
    };
    match.rsvps.push(newRsvp);
  }

  saveDatabase();
  res.json(match);
});

// 6. Remove an RSVP
app.delete('/api/matches/:id/rsvp/:rsvpId', (req, res) => {
  const { id, rsvpId } = req.params;
  const match = dbData.matches.find(m => m.id === id);
  if (!match) {
    return res.status(404).json({ error: 'Match not found' });
  }

  const filtered = match.rsvps.filter(r => r.id !== rsvpId);
  if (filtered.length === match.rsvps.length) {
    return res.status(404).json({ error: 'RSVP not found' });
  }

  match.rsvps = filtered;
  saveDatabase();
  res.json(match);
});

// 7. Verify Passcode
app.post('/api/verify-passcode', (req, res) => {
  const { passcode } = req.body;
  if (!passcode) {
    return res.status(400).json({ error: 'Passcode required' });
  }
  const isValid = passcode === dbData.managerPasscode;
  res.json({ isValid });
});

// 8. Update Passcode
app.post('/api/update-passcode', (req, res) => {
  const { currentPasscode, newPasscode } = req.body;
  if (!currentPasscode || !newPasscode) {
    return res.status(400).json({ error: 'Current and new passcode required' });
  }
  if (currentPasscode !== dbData.managerPasscode) {
    return res.status(403).json({ error: 'Incorrect current passcode' });
  }
  dbData.managerPasscode = newPasscode;
  saveDatabase();
  res.json({ success: true });
});


// Serve Frontend assets using Vite or Static middleware
const startServer = async () => {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on port ${PORT}`);
  });
};

startServer();
