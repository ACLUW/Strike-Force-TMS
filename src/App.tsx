/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Trophy, Award, Shield, User, Sparkles, 
  Settings, RefreshCw, Plus, Key, Check, Info, Lock
} from 'lucide-react';
import { Match, MatchType } from './types';
import MatchCard from './components/MatchCard';
import CreateInviteForm from './components/CreateInviteForm';
import PasscodeModal from './components/PasscodeModal';
import { demoFetch } from './demoApi';

const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const apiUrl = (path: string) => `${API_BASE_URL}${path}`;
const isDemoMode = !API_BASE_URL;
const apiFetch = (path: string, init?: RequestInit) =>
  isDemoMode ? demoFetch(path, init) : fetch(apiUrl(path), init);

export default function App() {
  // Application state
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past' | 'manager'>('upcoming');

  // Manager state
  const [isManager, setIsManager] = useState(false);
  const [passcodeModalOpen, setPasscodeModalOpen] = useState(false);

  // Manager Settings Form
  const [currentPasscode, setCurrentPasscode] = useState('');
  const [newPasscode, setNewPasscode] = useState('');
  const [passcodeUpdateSuccess, setPasscodeUpdateSuccess] = useState('');
  const [passcodeUpdateError, setPasscodeUpdateError] = useState('');
  const [updatingPasscode, setUpdatingPasscode] = useState(false);

  // Fetch matches from server
  const fetchMatches = async () => {
    setError('');
    try {
      const res = await apiFetch('/api/matches');
      if (!res.ok) throw new Error('Failed to fetch matches');
      const data = await res.json();
      setMatches(data);
    } catch (err) {
      setError('Could not connect to the backend server. Make sure it is running.');
    } finally {
      setLoading(false);
    }
  };

  // Check session storage for manager status on mount
  useEffect(() => {
    const savedManager = sessionStorage.getItem('team_tracker_is_manager');
    if (savedManager === 'true') {
      setIsManager(true);
    }
    fetchMatches();
  }, []);

  // API Handlers

  // 1. Verify Passcode
  const handleVerifyPasscode = async (passcode: string): Promise<boolean> => {
    try {
      const res = await apiFetch('/api/verify-passcode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode })
      });
      if (!res.ok) return false;
      const data = await res.json();
      return data.isValid;
    } catch (err) {
      return false;
    }
  };

  const unlockManagerMode = () => {
    setIsManager(true);
    sessionStorage.setItem('team_tracker_is_manager', 'true');
  };

  const lockManagerMode = () => {
    setIsManager(false);
    sessionStorage.removeItem('team_tracker_is_manager');
    if (activeTab === 'manager') {
      setActiveTab('upcoming');
    }
  };

  // 2. RSVP
  const handleRsvp = async (matchId: string, playerName: string, status: 'yes' | 'no') => {
    try {
      const res = await apiFetch(`/api/matches/${matchId}/rsvp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerName, status })
      });
      if (!res.ok) throw new Error('RSVP failed');
      
      // Update local state smoothly
      const updatedMatch = await res.json();
      setMatches(prev => prev.map(m => m.id === matchId ? updatedMatch : m));
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  // 3. Delete RSVP (Manager)
  const handleDeleteRsvp = async (matchId: string, rsvpId: string) => {
    try {
      const res = await apiFetch(`/api/matches/${matchId}/rsvp/${rsvpId}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Failed to delete RSVP');
      
      const updatedMatch = await res.json();
      setMatches(prev => prev.map(m => m.id === matchId ? updatedMatch : m));
    } catch (err) {
      alert('Failed to remove player RSVP.');
    }
  };

  // 4. Create Match (Manager)
  const handleCreateMatch = async (matchData: {
    type: MatchType;
    title: string;
    date: string;
    time: string;
    location: string;
    playerLimit: number;
    opponent?: string;
  }) => {
    const res = await apiFetch('/api/matches', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(matchData)
    });
    if (!res.ok) throw new Error('Failed to create event');
    
    const newMatch = await res.json();
    setMatches(prev => [newMatch, ...prev]);
    setActiveTab('upcoming'); // Switch to upcoming invites to see the new post
  };

  // 5. Delete Match (Manager)
  const handleDeleteMatch = async (matchId: string) => {
    try {
      const res = await apiFetch(`/api/matches/${matchId}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Failed to delete match');
      
      setMatches(prev => prev.filter(m => m.id !== matchId));
    } catch (err) {
      alert('Failed to delete the event.');
    }
  };

  // 6. Record/Update Scoreline (Manager)
  const handleUpdateScore = async (matchId: string, score: { ourScore: number; opponentScore: number }) => {
    try {
      const res = await apiFetch(`/api/matches/${matchId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'past',
          score
        })
      });
      if (!res.ok) throw new Error('Failed to update score');
      
      const updatedMatch = await res.json();
      setMatches(prev => prev.map(m => m.id === matchId ? updatedMatch : m));
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  // 7. Update Player Limit (Manager)
  const handleUpdateLimit = async (matchId: string, playerLimit: number) => {
    try {
      const res = await apiFetch(`/api/matches/${matchId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerLimit })
      });
      if (!res.ok) throw new Error('Failed to update player limit');
      
      const updatedMatch = await res.json();
      setMatches(prev => prev.map(m => m.id === matchId ? updatedMatch : m));
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  // 8. Change passcode (Manager)
  const handleUpdatePasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasscodeUpdateError('');
    setPasscodeUpdateSuccess('');
    
    if (!currentPasscode || !newPasscode) {
      setPasscodeUpdateError('Please fill in both passcode fields.');
      return;
    }

    setUpdatingPasscode(true);
    try {
      const res = await apiFetch('/api/update-passcode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPasscode, newPasscode })
      });
      
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to update passcode');
      }

      setPasscodeUpdateSuccess('Passcode updated successfully!');
      setCurrentPasscode('');
      setNewPasscode('');
    } catch (err: any) {
      setPasscodeUpdateError(err.message || 'Failed to update passcode. Try again.');
    } finally {
      setUpdatingPasscode(false);
    }
  };

  // Filter lists
  const upcomingMatches = matches.filter(m => m.status === 'upcoming');
  const pastMatches = matches.filter(m => m.status === 'past');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* HEADER BAR */}
      <header className="border-b border-slate-900 bg-slate-950/80 sticky top-0 z-40 backdrop-blur-md">
        <div className="w-full max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 p-2.5 text-slate-950 shadow-md">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-black tracking-tight text-slate-100">
                Squad Tracker
              </h1>
              <p className="text-4xs sm:text-2xs font-medium text-slate-500 uppercase tracking-widest">
                Team Match & RSVP Tracker
              </p>
            </div>
          </div>

          {/* MANAGER MODE TOGGLE */}
          <div className="flex items-center gap-2">
            {isManager ? (
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-flex items-center gap-1 text-2xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
                  <Shield className="h-3.5 w-3.5" />
                  Manager Mode
                </span>
                <button
                  onClick={lockManagerMode}
                  className="rounded-xl bg-slate-900 border border-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-400 hover:text-slate-200 hover:bg-slate-850 transition-all cursor-pointer"
                >
                  Lock
                </button>
              </div>
            ) : (
              <button
                onClick={() => setPasscodeModalOpen(true)}
                className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-3.5 py-1.5 text-xs font-bold text-emerald-400 hover:bg-emerald-500 hover:text-slate-950 transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <Shield className="h-3.5 w-3.5" />
                Manager Login
              </button>
            )}
          </div>
        </div>
      </header>

      {isDemoMode && (
        <div className="border-b border-amber-500/20 bg-amber-500/10 px-4 py-2 text-center text-xs text-amber-200">
          Interactive demo — changes are saved only in this browser.
        </div>
      )}

      {/* SUB-HEADER / MOTIVATION */}
      <div className="bg-gradient-to-b from-slate-900/60 to-transparent py-8 px-4 text-center border-b border-slate-900/40">
        <div className="max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 border border-slate-800 px-3 py-1 text-2xs text-slate-400 mb-3 font-mono">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />
            Active Team Hub
          </span>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-100">
            Never Overbook Your Pitch Again
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-2">
            Post friendly match and training invites. Once the squad limit is hit, additional player sign-ups are automatically waitlisted in exact chronological order.
          </p>
        </div>
      </div>

      {/* MAIN CONTAINER */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-8">
        
        {/* TABS SELECTOR */}
        <div className="flex border-b border-slate-900 mb-8 overflow-x-auto">
          <button
            onClick={() => setActiveTab('upcoming')}
            className={`pb-3.5 px-4 text-sm font-bold tracking-tight transition-all relative whitespace-nowrap cursor-pointer ${
              activeTab === 'upcoming'
                ? 'text-emerald-400'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="flex items-center gap-2">
              <Award className="h-4.5 w-4.5" />
              <span>Upcoming Invites ({upcomingMatches.length})</span>
            </div>
            {activeTab === 'upcoming' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-full"></span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('past')}
            className={`pb-3.5 px-4 text-sm font-bold tracking-tight transition-all relative whitespace-nowrap cursor-pointer ${
              activeTab === 'past'
                ? 'text-emerald-400'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="flex items-center gap-2">
              <Trophy className="h-4.5 w-4.5" />
              <span>Match History & Scores ({pastMatches.length})</span>
            </div>
            {activeTab === 'past' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-full"></span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('manager')}
            className={`pb-3.5 px-4 text-sm font-bold tracking-tight transition-all relative whitespace-nowrap cursor-pointer ${
              activeTab === 'manager'
                ? 'text-emerald-400'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="flex items-center gap-2">
              <Settings className="h-4.5 w-4.5" />
              <span>Manager Portal {isManager && '🛠️'}</span>
            </div>
            {activeTab === 'manager' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-full"></span>
            )}
          </button>
        </div>

        {/* LOADING & ERROR STATES */}
        {loading && (
          <div className="py-20 text-center text-slate-400 flex flex-col items-center justify-center gap-3">
            <RefreshCw className="h-8 w-8 text-emerald-400 animate-spin" />
            <p className="text-sm font-medium">Loading match and training details...</p>
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-red-950 bg-red-950/20 p-6 text-center max-w-md mx-auto my-12 shadow-xl">
            <Shield className="h-10 w-10 text-red-500 mx-auto mb-3" />
            <h4 className="font-bold text-slate-100 mb-1">Server Connection Error</h4>
            <p className="text-xs text-red-400 mb-4">{error}</p>
            <button
              onClick={() => { setLoading(true); fetchMatches(); }}
              className="rounded-lg bg-red-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-red-400 transition-all"
            >
              Retry Connection
            </button>
          </div>
        )}

        {/* TAB 1: UPCOMING INVITES */}
        {!loading && !error && activeTab === 'upcoming' && (
          <div>
            {upcomingMatches.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-800 p-12 text-center text-slate-500 max-w-lg mx-auto">
                <Award className="h-12 w-12 text-slate-600 mx-auto mb-3.5" />
                <h4 className="text-slate-300 font-bold mb-1">No Active Game Invites</h4>
                <p className="text-xs text-slate-400 max-w-xs mx-auto mb-5">
                  The team manager hasn't posted any upcoming friendly matches or training sessions yet.
                </p>
                {isManager && (
                  <button
                    onClick={() => setActiveTab('manager')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-4 py-2 text-xs font-bold text-slate-950 transition-all shadow-lg shadow-emerald-500/10 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    Post First Invite
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {upcomingMatches.map(match => (
                  <MatchCard
                    key={match.id}
                    match={match}
                    isManager={isManager}
                    onRsvp={handleRsvp}
                    onDeleteRsvp={handleDeleteRsvp}
                    onDeleteMatch={handleDeleteMatch}
                    onUpdateScore={handleUpdateScore}
                    onUpdateLimit={handleUpdateLimit}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: COMPLETED MATCHES & SCORES */}
        {!loading && !error && activeTab === 'past' && (
          <div>
            {pastMatches.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-800 p-12 text-center text-slate-500 max-w-lg mx-auto">
                <Trophy className="h-12 w-12 text-slate-600 mx-auto mb-3.5" />
                <h4 className="text-slate-300 font-bold mb-1">No Completed Matches Recorded</h4>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  Past matches and training sessions with their final score lines will appear here once recorded.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {pastMatches.map(match => (
                  <MatchCard
                    key={match.id}
                    match={match}
                    isManager={isManager}
                    onRsvp={handleRsvp}
                    onDeleteRsvp={handleDeleteRsvp}
                    onDeleteMatch={handleDeleteMatch}
                    onUpdateScore={handleUpdateScore}
                    onUpdateLimit={handleUpdateLimit}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: MANAGER PORTAL */}
        {!loading && !error && activeTab === 'manager' && (
          <div className="max-w-2xl mx-auto space-y-8">
            {!isManager ? (
              // LOCKED SCREEN
              <div className="rounded-2xl border border-slate-850 bg-slate-900/20 p-8 text-center shadow-xl">
                <div className="mx-auto rounded-full bg-slate-950 w-14 h-14 flex items-center justify-center border border-slate-800 mb-4">
                  <Lock className="h-6 w-6 text-emerald-400" />
                </div>
                <h3 className="text-lg font-bold text-slate-200 mb-1">Manager Mode Locked</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto mb-6">
                  You must verify your manager passcode to access scheduling, scoreline recording, and squad edits.
                </p>
                <button
                  onClick={() => setPasscodeModalOpen(true)}
                  className="rounded-xl bg-emerald-500 hover:bg-emerald-400 px-5 py-2.5 text-xs font-bold text-slate-950 transition-all shadow-lg shadow-emerald-500/10 cursor-pointer"
                >
                  Enter Passcode to Unlock
                </button>
              </div>
            ) : (
              // UNLOCKED MANAGER TOOLS
              <>
                {/* Visual indicator of unlocked session */}
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-4 flex items-start gap-3">
                  <Shield className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-emerald-400">Manager Session Active</h4>
                    <p className="text-2xs text-slate-350 mt-1">
                      You have full authorization to post new events, delete match slots, edit player capacities, adjust chronological waitlists, and record scores. Toggle Lock in the header to end your session.
                    </p>
                  </div>
                </div>

                {/* Create Invite Form */}
                <CreateInviteForm onSubmit={handleCreateMatch} />

                {/* Manage Passcode settings */}
                <div className="rounded-2xl border border-slate-800 bg-slate-900/30 p-6 shadow-xl">
                  <div className="flex items-center gap-2 mb-4">
                    <Key className="h-4.5 w-4.5 text-emerald-400" />
                    <h3 className="font-bold text-slate-200 text-sm">Update Manager Passcode</h3>
                  </div>

                  <form onSubmit={handleUpdatePasscode} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-3xs font-semibold uppercase tracking-wider text-slate-450 mb-1.5">
                          Current Passcode
                        </label>
                        <input
                          type="password"
                          value={currentPasscode}
                          onChange={(e) => setCurrentPasscode(e.target.value)}
                          placeholder="Current passcode"
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 placeholder-slate-650"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-3xs font-semibold uppercase tracking-wider text-slate-450 mb-1.5">
                          New Passcode
                        </label>
                        <input
                          type="password"
                          value={newPasscode}
                          onChange={(e) => setNewPasscode(e.target.value)}
                          placeholder="New passcode"
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 placeholder-slate-650"
                          required
                        />
                      </div>
                    </div>

                    {passcodeUpdateError && (
                      <p className="text-xs text-red-400">{passcodeUpdateError}</p>
                    )}

                    {passcodeUpdateSuccess && (
                      <p className="text-xs text-emerald-400 font-semibold">{passcodeUpdateSuccess}</p>
                    )}

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={updatingPasscode}
                        className="rounded-lg bg-slate-850 hover:bg-slate-800 border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-200 transition-colors"
                      >
                        {updatingPasscode ? 'Updating...' : 'Change Passcode'}
                      </button>
                    </div>
                  </form>
                </div>
              </>
            )}
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-900 bg-slate-950/80 py-6 text-center text-xs text-slate-500">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p>© 2026 Sports Team Tracker. Delivers the MVP for friendly matches and training schedules.</p>
          <div className="flex items-center gap-1.5 text-slate-600 bg-slate-950 px-2 py-1 rounded border border-slate-850 font-mono text-3xs">
            <span>Passcode: coach123</span>
          </div>
        </div>
      </footer>

      {/* PASSCODE VERIFICATION MODAL */}
      <PasscodeModal
        isOpen={passcodeModalOpen}
        onClose={() => setPasscodeModalOpen(false)}
        onVerify={handleVerifyPasscode}
        onSuccess={unlockManagerMode}
      />
    </div>
  );
}
