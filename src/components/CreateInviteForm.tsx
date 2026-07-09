import React, { useState } from 'react';
import { Calendar, Clock, MapPin, Users, Award, Trophy, ChevronRight, Sparkles } from 'lucide-react';
import { MatchType } from '../types';

interface CreateInviteFormProps {
  onSubmit: (data: {
    type: MatchType;
    title: string;
    date: string;
    time: string;
    location: string;
    playerLimit: number;
    opponent?: string;
  }) => Promise<void>;
}

export default function CreateInviteForm({ onSubmit }: CreateInviteFormProps) {
  const [type, setType] = useState<MatchType>('match');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');
  const [playerLimit, setPlayerLimit] = useState<number>(10);
  const [opponent, setOpponent] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // Auto-generate title for match if opponent changes
  const handleOpponentChange = (value: string) => {
    setOpponent(value);
    if (type === 'match') {
      setTitle(value ? `vs ${value}` : '');
    }
  };

  const handleTypeChange = (newType: MatchType) => {
    setType(newType);
    if (newType === 'training') {
      setTitle('Weekly Training Session');
      setOpponent('');
    } else {
      setTitle(opponent ? `vs ${opponent}` : '');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title || !date || !time || !location || !playerLimit) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    try {
      await onSubmit({
        type,
        title,
        date,
        time,
        location,
        playerLimit: Number(playerLimit),
        opponent: type === 'match' ? opponent : undefined
      });

      // Show success briefly
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        // Reset form
        setTitle(type === 'training' ? 'Weekly Training Session' : '');
        setOpponent('');
        setDate('');
        setTime('');
        setLocation('');
        setPlayerLimit(10);
      }, 2000);
    } catch (err) {
      setError('Failed to create match/training invite. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="create-invite-form" className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl backdrop-blur-xs">
      <div className="flex items-center gap-2 mb-6">
        <div className="rounded-lg bg-emerald-500/15 p-1.5">
          <Sparkles className="h-5 w-5 text-emerald-400" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-100">Post New Event Invite</h3>
          <p className="text-xs text-slate-400">Create a friendly match or training session to poll your team</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Toggle Type */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Event Type
          </label>
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-950 p-1">
            <button
              type="button"
              onClick={() => handleTypeChange('match')}
              className={`flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition-all ${
                type === 'match'
                  ? 'bg-emerald-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Trophy className="h-4 w-4" />
              Friendly Match
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('training')}
              className={`flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition-all ${
                type === 'training'
                  ? 'bg-emerald-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Award className="h-4 w-4" />
              Training Session
            </button>
          </div>
        </div>

        {/* Form Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Opponent (Match Only) */}
          {type === 'match' && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Opponent Team <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g., Rovers FC"
                value={opponent}
                onChange={(e) => handleOpponentChange(e.target.value)}
                required={type === 'match'}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 placeholder-slate-600 focus:border-emerald-500 focus:outline-hidden focus:ring-1 focus:ring-emerald-500 text-sm"
              />
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Event Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder={type === 'match' ? 'e.g., vs Rovers FC' : 'e.g., Wednesday Tactical Drill'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 placeholder-slate-600 focus:border-emerald-500 focus:outline-hidden focus:ring-1 focus:ring-emerald-500 text-sm"
            />
          </div>

          {/* Date */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              <Calendar className="h-3.5 w-3.5 text-slate-500" />
              Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 placeholder-slate-600 focus:border-emerald-500 focus:outline-hidden focus:ring-1 focus:ring-emerald-500 text-sm font-mono"
            />
          </div>

          {/* Time */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              <Clock className="h-3.5 w-3.5 text-slate-500" />
              Time <span className="text-red-500">*</span>
            </label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 placeholder-slate-600 focus:border-emerald-500 focus:outline-hidden focus:ring-1 focus:ring-emerald-500 text-sm font-mono"
            />
          </div>

          {/* Location */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              <MapPin className="h-3.5 w-3.5 text-slate-500" />
              Location <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g., Goals Pitch 3, West Road"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 placeholder-slate-600 focus:border-emerald-500 focus:outline-hidden focus:ring-1 focus:ring-emerald-500 text-sm"
            />
          </div>

          {/* Player Limit */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              <Users className="h-3.5 w-3.5 text-slate-500" />
              Squad Limit (Player Cap) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="1"
              max="50"
              value={playerLimit}
              onChange={(e) => setPlayerLimit(Math.max(1, Number(e.target.value)))}
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 focus:border-emerald-500 focus:outline-hidden focus:ring-1 focus:ring-emerald-500 text-sm font-mono"
            />
            <p className="mt-1 text-2xs text-slate-500">
              Additional 'Yes' RSVPs beyond this limit will go onto the Waitlist automatically.
            </p>
          </div>
        </div>

        {error && (
          <div className="rounded-lg bg-red-950/40 border border-red-900/30 p-3 text-sm text-red-400">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || success}
          className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold shadow-lg transition-all ${
            success
              ? 'bg-emerald-500 text-slate-950'
              : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-50'
          }`}
        >
          {success ? (
            <span>✓ Invite Posted Successfully!</span>
          ) : loading ? (
            <span>Posting Invite...</span>
          ) : (
            <>
              <span>Post Event Invite</span>
              <ChevronRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
