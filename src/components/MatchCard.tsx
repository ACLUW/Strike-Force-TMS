import React, { useState, useEffect } from 'react';
import { 
  Calendar, Clock, MapPin, Users, AlertTriangle, 
  Trash2, UserPlus, Trophy, Award, CheckCircle2, 
  XCircle, Hourglass, ShieldAlert, Sparkles, Plus, Check, X
} from 'lucide-react';
import { Match, RSVP } from '../types';

interface MatchCardProps {
  key?: string;
  match: Match;
  isManager: boolean;
  onRsvp: (matchId: string, playerName: string, status: 'yes' | 'no') => Promise<void>;
  onDeleteRsvp: (matchId: string, rsvpId: string) => Promise<void>;
  onDeleteMatch: (matchId: string) => Promise<void>;
  onUpdateScore: (matchId: string, score: { ourScore: number; opponentScore: number }) => Promise<void>;
  onUpdateLimit: (matchId: string, limit: number) => Promise<void>;
}

export default function MatchCard({
  match,
  isManager,
  onRsvp,
  onDeleteRsvp,
  onDeleteMatch,
  onUpdateScore,
  onUpdateLimit
}: MatchCardProps) {
  // RSVP State
  const [playerName, setPlayerName] = useState('');
  const [submittingRsvp, setSubmittingRsvp] = useState(false);
  const [rsvpError, setRsvpError] = useState('');

  // Local storage name recall
  useEffect(() => {
    const savedName = localStorage.getItem('team_tracker_player_name');
    if (savedName) {
      setPlayerName(savedName);
    }
  }, []);

  // Score editing State (Manager)
  const [isSettingScore, setIsSettingScore] = useState(false);
  const [ourScore, setOurScore] = useState<number>(0);
  const [opponentScore, setOpponentScore] = useState<number>(0);
  const [savingScore, setSavingScore] = useState(false);

  // Limit editing State (Manager)
  const [isEditingLimit, setIsEditingLimit] = useState(false);
  const [tempLimit, setTempLimit] = useState<number>(match.playerLimit);

  // Process RSVPs
  // Sort RSVPs with 'yes' chronologically by timestamp
  const yesRsvps = match.rsvps
    .filter(r => r.status === 'yes')
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  const noRsvps = match.rsvps
    .filter(r => r.status === 'no')
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  const playerLimit = match.playerLimit;
  const confirmedPlayers = yesRsvps.slice(0, playerLimit);
  const waitlistedPlayers = yesRsvps.slice(playerLimit);

  const totalConfirmedCount = confirmedPlayers.length;
  const totalWaitlistCount = waitlistedPlayers.length;
  const isFull = totalConfirmedCount >= playerLimit;

  // Format date nicely
  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric',
      year: 'numeric' 
    });
  };

  const handleRsvpSubmit = async (status: 'yes' | 'no') => {
    setRsvpError('');
    if (!playerName.trim()) {
      setRsvpError('Please enter your name.');
      return;
    }

    setSubmittingRsvp(true);
    try {
      await onRsvp(match.id, playerName.trim(), status);
      localStorage.setItem('team_tracker_player_name', playerName.trim());
    } catch (err) {
      setRsvpError('RSVP failed. Please check your connection.');
    } finally {
      setSubmittingRsvp(false);
    }
  };

  const handleScoreSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingScore(true);
    try {
      await onUpdateScore(match.id, { ourScore, opponentScore });
      setIsSettingScore(false);
    } catch (err) {
      alert('Failed to update score.');
    } finally {
      setSavingScore(false);
    }
  };

  const handleLimitSubmit = async () => {
    if (tempLimit < 1) return;
    try {
      await onUpdateLimit(match.id, tempLimit);
      setIsEditingLimit(false);
    } catch (err) {
      alert('Failed to update player limit.');
    }
  };

  // Check if current user is already in the lists
  const myRsvp = match.rsvps.find(
    r => r.playerName.trim().toLowerCase() === playerName.trim().toLowerCase()
  );

  return (
    <div 
      id={`match-card-${match.id}`}
      className={`rounded-2xl border bg-slate-900 shadow-lg overflow-hidden transition-all duration-300 ${
        match.status === 'past' 
          ? 'border-slate-800 bg-slate-900/40 opacity-90' 
          : isFull 
            ? 'border-amber-500/30 ring-1 ring-amber-500/10' 
            : 'border-slate-800'
      }`}
    >
      {/* Card Header with game type/status */}
      <div className={`p-4 flex items-center justify-between border-b border-slate-850 ${
        match.status === 'past' ? 'bg-slate-950/60' : 'bg-slate-950'
      }`}>
        <div className="flex items-center gap-2">
          {match.type === 'match' ? (
            <div className="rounded-md bg-emerald-500/15 p-1.5 text-emerald-400">
              <Trophy className="h-4.5 w-4.5" />
            </div>
          ) : (
            <div className="rounded-md bg-blue-500/15 p-1.5 text-blue-400">
              <Award className="h-4.5 w-4.5" />
            </div>
          )}
          <div>
            <span className="text-2xs font-semibold uppercase tracking-wider text-slate-500">
              {match.type === 'match' ? 'Friendly Match' : 'Training Session'}
            </span>
            <h4 className="font-bold text-slate-200 text-sm md:text-base leading-tight">
              {match.title}
            </h4>
          </div>
        </div>

        {/* Badges / Manager Controls */}
        <div className="flex items-center gap-2">
          {match.status === 'past' ? (
            <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-2xs font-bold text-slate-400 uppercase tracking-wide">
              Completed
            </span>
          ) : isFull ? (
            <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-2xs font-bold text-amber-400 border border-amber-500/20 uppercase tracking-wide flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse"></span>
              Full
            </span>
          ) : (
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-2xs font-bold text-emerald-400 border border-emerald-500/20 uppercase tracking-wide flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Open
            </span>
          )}

          {isManager && (
            <button
              onClick={() => {
                if (confirm('Are you sure you want to delete this event? This will erase all RSVPs too.')) {
                  onDeleteMatch(match.id);
                }
              }}
              title="Delete Event"
              className="rounded-lg p-1 text-slate-500 hover:bg-red-950/40 hover:text-red-400 transition-colors"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Details Area */}
      <div className="p-5 border-b border-slate-850 bg-slate-900/30">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-350">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>{formatDate(match.date)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-emerald-400 shrink-0" />
            <span className="font-mono">{match.time}</span>
          </div>
          <div className="flex items-center gap-2 col-span-1 sm:col-span-1">
            <MapPin className="h-4 w-4 text-emerald-400 shrink-0" />
            <span className="truncate" title={match.location}>{match.location}</span>
          </div>
        </div>

        {/* SCORE DISPLAY FOR PAST GAMES */}
        {match.status === 'past' && match.score && (
          <div className="mt-5 rounded-xl bg-slate-950/80 p-4 border border-slate-800/60">
            <div className="text-center">
              <span className="text-2xs font-semibold uppercase tracking-wider text-slate-500">Final Scoreline</span>
              <div className="flex items-center justify-center gap-6 mt-1.5">
                <div className="text-right">
                  <p className="text-xs font-semibold text-slate-400">Our Team</p>
                  <p className="text-2xl font-bold font-mono text-emerald-400">{match.score.ourScore}</p>
                </div>
                <div className="text-slate-600 font-bold text-lg">-</div>
                <div className="text-left">
                  <p className="text-xs font-semibold text-slate-400">{match.opponent || 'Opponent'}</p>
                  <p className="text-2xl font-bold font-mono text-slate-300">{match.score.opponentScore}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SPOT TRACKER PROGRESS BAR (UPCOMING GAMES) */}
        {match.status === 'upcoming' && (
          <div className="mt-5">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-400 flex items-center gap-1">
                <Users className="h-3.5 w-3.5 text-slate-500" />
                <span>Squad Limit:</span>
                {isEditingLimit ? (
                  <div className="flex items-center gap-1 font-mono">
                    <input
                      type="number"
                      min="1"
                      value={tempLimit}
                      onChange={(e) => setTempLimit(Number(e.target.value))}
                      className="w-12 rounded bg-slate-950 px-1 border border-slate-700 py-0.5 text-center text-slate-100 text-xs"
                    />
                    <button onClick={handleLimitSubmit} className="text-emerald-400 hover:text-emerald-300">
                      <Check className="h-3 w-3" />
                    </button>
                    <button onClick={() => setIsEditingLimit(false)} className="text-red-400 hover:text-red-300">
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ) : (
                  <span className="font-semibold text-slate-250 flex items-center gap-1">
                    {playerLimit} spots
                    {isManager && (
                      <button 
                        onClick={() => { setTempLimit(playerLimit); setIsEditingLimit(true); }}
                        className="text-emerald-500 hover:text-emerald-400 text-2xs underline ml-1 cursor-pointer"
                      >
                        (Edit)
                      </button>
                    )}
                  </span>
                )}
              </span>

              {/* Spots description */}
              <span className="font-medium">
                {totalConfirmedCount === 0 ? (
                  <span className="text-slate-400">No players registered yet</span>
                ) : totalConfirmedCount < playerLimit ? (
                  <span className="text-emerald-400 font-mono">{playerLimit - totalConfirmedCount} spots left</span>
                ) : (
                  <span className="text-amber-500 font-semibold flex items-center gap-1">
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                    <span>Squad full</span>
                    {totalWaitlistCount > 0 && (
                      <span className="text-xs text-amber-400 font-mono">({totalWaitlistCount} waitlisted)</span>
                    )}
                  </span>
                )}
              </span>
            </div>

            {/* Progress Bar */}
            <div className="relative h-2.5 w-full rounded-full bg-slate-950 overflow-hidden border border-slate-850">
              {/* Confirmed players bar */}
              <div 
                className={`absolute left-0 top-0 h-full rounded-full transition-all duration-500 ${
                  isFull ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min(100, (totalConfirmedCount / playerLimit) * 100)}%` }}
              ></div>
            </div>
            
            {/* Visual indicators underneath progress bar */}
            <div className="flex justify-between items-center mt-2">
              <span className="text-3xs font-mono text-slate-500">0 / {playerLimit}</span>
              <span className="text-3xs font-mono text-slate-400 bg-slate-950/60 px-1.5 py-0.5 rounded border border-slate-850">
                {totalConfirmedCount} confirmed
              </span>
            </div>
          </div>
        )}
      </div>

      {/* RSVP FORM AREA FOR UPCOMING GAMES */}
      {match.status === 'upcoming' && (
        <div className="p-5 border-b border-slate-850 bg-slate-950/40">
          <div className="flex flex-col gap-3">
            <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <UserPlus className="h-3.5 w-3.5 text-emerald-400" />
              <span>Submit Your RSVP Registration</span>
            </h5>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                placeholder="Type your full name..."
                value={playerName}
                onChange={(e) => {
                  setPlayerName(e.target.value);
                  setRsvpError('');
                }}
                className={`flex-1 rounded-xl border bg-slate-950 px-4 py-2 text-sm text-slate-100 placeholder-slate-600 focus:border-emerald-500 focus:outline-hidden focus:ring-1 focus:ring-emerald-500 ${
                  rsvpError ? 'border-red-500' : 'border-slate-800'
                }`}
              />

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleRsvpSubmit('yes')}
                  disabled={submittingRsvp}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-4 py-2 text-xs font-bold text-slate-950 shadow-md hover:shadow-emerald-500/10 transition-all disabled:opacity-50"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  I'm In (Yes)
                </button>
                <button
                  type="button"
                  onClick={() => handleRsvpSubmit('no')}
                  disabled={submittingRsvp}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 hover:text-slate-100 border border-slate-700 px-4 py-2 text-xs font-bold text-slate-300 transition-all disabled:opacity-50"
                >
                  <XCircle className="h-4 w-4" />
                  No (Out)
                </button>
              </div>
            </div>

            {myRsvp && (
              <div className="text-2xs text-slate-400 mt-0.5 flex items-center gap-1.5">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
                <span>
                  You are registered as <strong className="text-slate-200">"{myRsvp.playerName}"</strong>: {' '}
                  <span className={myRsvp.status === 'yes' ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
                    {myRsvp.status === 'yes' 
                      ? (yesRsvps.findIndex(r => r.id === myRsvp.id) < playerLimit ? 'CONFIRMED IN SQUAD' : `WAITLISTED (#${yesRsvps.findIndex(r => r.id === myRsvp.id) - playerLimit + 1})`) 
                      : 'DECLINED'}
                  </span>
                </span>
              </div>
            )}

            {rsvpError && (
              <p className="text-xs text-red-400 mt-1">{rsvpError}</p>
            )}
          </div>
        </div>
      )}

      {/* SQUAD LISTS ACCORDIONS / DETAIL BLOCKS */}
      <div className="p-5 space-y-4">
        {/* 1. CONFIRMED SQUAD */}
        <div>
          <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span>Confirmed Squad</span>
            </span>
            <span className="text-2xs font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/15 px-1.5 py-0.5 rounded">
              {totalConfirmedCount} / {playerLimit} Max
            </span>
          </h5>

          {confirmedPlayers.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 p-4 text-center text-xs text-slate-500">
              Squad is empty. Register above to be the first!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {confirmedPlayers.map((player, index) => (
                <div 
                  key={player.id} 
                  className="flex items-center justify-between rounded-xl bg-slate-950 px-3 py-2 border border-slate-850 group hover:border-slate-800 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold font-mono text-emerald-500 w-4">{index + 1}</span>
                    <div className="text-left">
                      <p className="text-xs font-semibold text-slate-200 leading-none">{player.playerName}</p>
                      <p className="text-3xs text-slate-500 mt-0.5 font-mono">
                        {new Date(player.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                  
                  {isManager && (
                    <button
                      onClick={() => onDeleteRsvp(match.id, player.id)}
                      className="opacity-0 group-hover:opacity-100 focus:opacity-100 rounded p-0.5 text-slate-500 hover:bg-slate-800 hover:text-red-400 transition-all cursor-pointer"
                      title="Remove Player"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 2. CHRONOLOGICAL WAITLIST - THE CORE FRUSTRATION RESOLUTION */}
        {match.status === 'upcoming' && (
          <div>
            <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Hourglass className="h-4 w-4 text-amber-500" />
                <span>Queue Waitlist (Chronological Order)</span>
              </span>
              <span className="text-2xs font-mono bg-amber-500/10 text-amber-400 border border-amber-500/15 px-1.5 py-0.5 rounded">
                {totalWaitlistCount} Waitlisted
              </span>
            </h5>

            {waitlistedPlayers.length === 0 ? (
              <div className="rounded-xl border border-slate-800/40 bg-slate-950/20 px-4 py-3 text-center text-xs text-slate-500">
                No waitlist. Current squad has open slots.
              </div>
            ) : (
              <div className="space-y-1.5">
                {/* Notice banner for transparency */}
                <div className="text-2xs text-amber-500 bg-amber-950/10 border border-amber-900/20 rounded-lg p-2 flex items-start gap-1.5 mb-2.5">
                  <ShieldAlert className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5" />
                  <p>
                    These players joined after the squad limit of {playerLimit} was exceeded. If anyone above cancels, players will move up automatically in this exact order.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {waitlistedPlayers.map((player, index) => (
                    <div 
                      key={player.id} 
                      className="flex items-center justify-between rounded-xl bg-amber-950/10 px-3 py-2 border border-amber-950/20 group hover:border-amber-900/30 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold font-mono text-amber-500 w-5">#{index + 1}</span>
                        <div className="text-left">
                          <p className="text-xs font-semibold text-slate-200 leading-none">{player.playerName}</p>
                          <p className="text-3xs text-slate-400 mt-0.5 font-mono">
                            Joined {new Date(player.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                      
                      {isManager && (
                        <button
                          onClick={() => onDeleteRsvp(match.id, player.id)}
                          className="opacity-0 group-hover:opacity-100 focus:opacity-100 rounded p-0.5 text-slate-500 hover:bg-slate-800 hover:text-red-400 transition-all cursor-pointer"
                          title="Remove Player"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3. CAN'T MAKE IT (DECLINED) */}
        <div>
          <button 
            type="button"
            className="flex items-center justify-between w-full text-left text-xs font-semibold uppercase tracking-wider text-slate-500 hover:text-slate-400 transition-colors mb-2"
          >
            <span className="flex items-center gap-1.5">
              <XCircle className="h-4 w-4" />
              <span>Unavailable Players ({noRsvps.length})</span>
            </span>
          </button>
          
          {noRsvps.length > 0 && (
            <div className="flex flex-wrap gap-1.5 bg-slate-950/40 p-2.5 rounded-xl border border-slate-850/60">
              {noRsvps.map(player => (
                <div 
                  key={player.id}
                  className="flex items-center gap-1 text-2xs bg-slate-900 border border-slate-800/80 rounded-lg px-2 py-1 text-slate-400"
                >
                  <span>{player.playerName}</span>
                  {isManager && (
                    <button
                      onClick={() => onDeleteRsvp(match.id, player.id)}
                      className="ml-1 text-slate-600 hover:text-red-400 transition-colors"
                      title="Remove"
                    >
                      <Trash2 className="h-2.5 w-2.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* CARD MANAGER CONTROLS FOOTER */}
      {isManager && (
        <div className="border-t border-slate-850 bg-slate-950/50 p-4 flex flex-wrap gap-2 justify-between items-center">
          <span className="text-2xs text-emerald-400 flex items-center gap-1">
            <Sparkles className="h-3 w-3" />
            Manager Controls Active
          </span>

          <div className="flex gap-2">
            {match.status === 'upcoming' ? (
              <button
                onClick={() => {
                  setOurScore(0);
                  setOpponentScore(0);
                  setIsSettingScore(!isSettingScore);
                }}
                className="rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 px-3 py-1.5 text-xs font-bold text-emerald-400 transition-all flex items-center gap-1 border border-emerald-500/20"
              >
                <Trophy className="h-3.5 w-3.5" />
                Record Scoreline
              </button>
            ) : (
              <button
                onClick={() => {
                  setOurScore(match.score?.ourScore || 0);
                  setOpponentScore(match.score?.opponentScore || 0);
                  setIsSettingScore(!isSettingScore);
                }}
                className="rounded-lg bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-xs font-bold text-slate-300 transition-all flex items-center gap-1 border border-slate-700"
              >
                <Trophy className="h-3.5 w-3.5" />
                Edit Scoreline
              </button>
            )}
          </div>
        </div>
      )}

      {/* SCORE RECORDING DRAWER/POPOVER */}
      {isSettingScore && isManager && (
        <div className="bg-slate-950 p-5 border-t border-slate-850 animate-fade-in">
          <form onSubmit={handleScoreSubmit}>
            <h6 className="text-xs font-bold text-slate-300 mb-3 uppercase tracking-wider">
              {match.status === 'upcoming' ? 'Record Final Scoreline' : 'Edit Game Scoreline'}
            </h6>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-2xs uppercase text-slate-400 font-semibold mb-1">Our Team Score</label>
                <input
                  type="number"
                  min="0"
                  value={ourScore}
                  onChange={(e) => setOurScore(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded bg-slate-900 border border-slate-800 py-1 px-2 text-center text-lg font-bold font-mono text-emerald-400"
                  required
                />
              </div>
              <div>
                <label className="block text-2xs uppercase text-slate-400 font-semibold mb-1">{match.opponent || 'Opponent'} Score</label>
                <input
                  type="number"
                  min="0"
                  value={opponentScore}
                  onChange={(e) => setOpponentScore(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded bg-slate-900 border border-slate-800 py-1 px-2 text-center text-lg font-bold font-mono text-slate-300"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setIsSettingScore(false)}
                className="rounded-lg bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-slate-400"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingScore}
                className="rounded-lg bg-emerald-500 hover:bg-emerald-400 px-4 py-1.5 text-slate-950 font-bold"
              >
                {savingScore ? 'Saving...' : 'Save Score & Close'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
