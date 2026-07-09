import { Match, TeamData } from './types';

const STORAGE_KEY = 'strike_force_demo_data';

const createInitialData = (): TeamData => ({
  managerPasscode: 'coach123',
  matches: [
    {
      id: 'demo-match-1',
      type: 'match',
      title: 'vs Green Athletic FC',
      date: '2026-07-18',
      time: '18:00',
      location: 'Community Arena, Pitch A',
      playerLimit: 5,
      opponent: 'Green Athletic FC',
      status: 'upcoming',
      createdAt: '2026-07-01T10:00:00.000Z',
      rsvps: [
        { id: 'r1', playerName: 'Marcus', status: 'yes', timestamp: '2026-07-02T12:00:00.000Z' },
        { id: 'r2', playerName: 'Bruno', status: 'yes', timestamp: '2026-07-02T12:05:00.000Z' },
        { id: 'r3', playerName: 'Kobbie', status: 'yes', timestamp: '2026-07-02T12:15:00.000Z' },
        { id: 'r4', playerName: 'Alejandro', status: 'yes', timestamp: '2026-07-02T12:30:00.000Z' },
        { id: 'r5', playerName: 'Lisandro', status: 'yes', timestamp: '2026-07-02T12:45:00.000Z' },
        { id: 'r6', playerName: 'Amad', status: 'yes', timestamp: '2026-07-02T13:00:00.000Z' },
      ],
    },
    {
      id: 'demo-training-1',
      type: 'training',
      title: 'Weekly Tactical Training',
      date: '2026-07-15',
      time: '19:30',
      location: 'Powerleague Central, Turf 3',
      playerLimit: 8,
      status: 'upcoming',
      createdAt: '2026-07-05T09:00:00.000Z',
      rsvps: [
        { id: 't1', playerName: 'Marcus', status: 'yes', timestamp: '2026-07-05T10:00:00.000Z' },
        { id: 't2', playerName: 'Bruno', status: 'yes', timestamp: '2026-07-05T10:05:00.000Z' },
        { id: 't3', playerName: 'Christian', status: 'no', timestamp: '2026-07-05T10:25:00.000Z' },
      ],
    },
    {
      id: 'demo-match-2',
      type: 'match',
      title: 'vs Oakridge FC',
      date: '2026-07-04',
      time: '15:00',
      location: 'Oakridge Community Turf',
      playerLimit: 11,
      opponent: 'Oakridge FC',
      status: 'past',
      score: { ourScore: 4, opponentScore: 2 },
      createdAt: '2026-06-25T08:00:00.000Z',
      rsvps: [],
    },
  ],
});

const loadData = (): TeamData => {
  const storedData = localStorage.getItem(STORAGE_KEY);
  if (!storedData) {
    const initialData = createInitialData();
    saveData(initialData);
    return initialData;
  }

  return JSON.parse(storedData);
};

const saveData = (data: TeamData) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

const getBody = async (init?: RequestInit) =>
  init?.body ? JSON.parse(String(init.body)) : {};

const generateId = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const demoFetch = async (path: string, init?: RequestInit): Promise<Response> => {
  const method = init?.method || 'GET';
  const data = loadData();

  if (path === '/api/matches' && method === 'GET') {
    return jsonResponse(data.matches);
  }

  if (path === '/api/matches' && method === 'POST') {
    const body = await getBody(init);
    const match: Match = {
      ...body,
      id: generateId('match'),
      playerLimit: Number(body.playerLimit),
      status: 'upcoming',
      rsvps: [],
      createdAt: new Date().toISOString(),
    };
    data.matches.unshift(match);
    saveData(data);
    return jsonResponse(match, 201);
  }

  if (path === '/api/verify-passcode' && method === 'POST') {
    const body = await getBody(init);
    return jsonResponse({ isValid: body.passcode === data.managerPasscode });
  }

  if (path === '/api/update-passcode' && method === 'POST') {
    const body = await getBody(init);
    if (body.currentPasscode !== data.managerPasscode) {
      return jsonResponse({ error: 'Incorrect current passcode' }, 403);
    }
    data.managerPasscode = body.newPasscode;
    saveData(data);
    return jsonResponse({ success: true });
  }

  const rsvpMatch = path.match(/^\/api\/matches\/([^/]+)\/rsvp$/);
  if (rsvpMatch && method === 'POST') {
    const match = data.matches.find(item => item.id === rsvpMatch[1]);
    if (!match) return jsonResponse({ error: 'Match not found' }, 404);

    const body = await getBody(init);
    const playerName = String(body.playerName).trim();
    const existingRsvp = match.rsvps.find(
      rsvp => rsvp.playerName.toLowerCase() === playerName.toLowerCase(),
    );

    if (existingRsvp) {
      if (existingRsvp.status === 'no' && body.status === 'yes') {
        existingRsvp.timestamp = new Date().toISOString();
      }
      existingRsvp.playerName = playerName;
      existingRsvp.status = body.status;
    } else {
      match.rsvps.push({
        id: generateId('rsvp'),
        playerName,
        status: body.status,
        timestamp: new Date().toISOString(),
      });
    }

    saveData(data);
    return jsonResponse(match);
  }

  const deleteRsvpMatch = path.match(/^\/api\/matches\/([^/]+)\/rsvp\/([^/]+)$/);
  if (deleteRsvpMatch && method === 'DELETE') {
    const match = data.matches.find(item => item.id === deleteRsvpMatch[1]);
    if (!match) return jsonResponse({ error: 'Match not found' }, 404);
    match.rsvps = match.rsvps.filter(rsvp => rsvp.id !== deleteRsvpMatch[2]);
    saveData(data);
    return jsonResponse(match);
  }

  const matchRoute = path.match(/^\/api\/matches\/([^/]+)$/);
  if (matchRoute) {
    const matchIndex = data.matches.findIndex(item => item.id === matchRoute[1]);
    if (matchIndex === -1) return jsonResponse({ error: 'Match not found' }, 404);

    if (method === 'DELETE') {
      data.matches.splice(matchIndex, 1);
      saveData(data);
      return jsonResponse({ success: true });
    }

    if (method === 'PUT') {
      const body = await getBody(init);
      data.matches[matchIndex] = { ...data.matches[matchIndex], ...body };
      saveData(data);
      return jsonResponse(data.matches[matchIndex]);
    }
  }

  return jsonResponse({ error: 'Demo route not found' }, 404);
};
