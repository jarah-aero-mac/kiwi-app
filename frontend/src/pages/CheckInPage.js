import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useChirp } from '../hooks/useChirp';

const MOODS = [
  { key: 'happy',   emoji: '😊', label: 'Happy' },
  { key: 'excited', emoji: '🤩', label: 'Excited' },
  { key: 'sad',     emoji: '😢', label: 'Sad' },
  { key: 'bored',   emoji: '😶', label: 'Bored' },
  { key: 'tired',   emoji: '😴', label: 'Tired' },
  { key: 'anxious', emoji: '😰', label: 'Anxious' },
  { key: 'calm',    emoji: '😌', label: 'Calm' },
  { key: 'angry',   emoji: '😤', label: 'Angry' },
  { key: 'lonely',  emoji: '🥺', label: 'Lonely' },
];

export default function CheckInPage() {
  const { api } = useAuth();
  const chirp = useChirp();
  const [selectedMood, setSelectedMood] = useState(null);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const save = async () => {
    if (!selectedMood) return;
    setSaving(true);
    await api('/moods', {
      method: 'POST',
      body: JSON.stringify({ mood: selectedMood, note }),
    });
    chirp('happy');
    setSaved(true);
    setSaving(false);
    setTimeout(() => setSaved(false), 3000);
  };

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="checkin-page">
      <div>
        <h2>Daily check-in</h2>
        <p>{today}</p>
      </div>

      <div>
        <p style={{ fontWeight: 600, marginBottom: '12px' }}>How are you feeling right now?</p>
        <div className="mood-grid">
          {MOODS.map(m => (
            <button
              key={m.key}
              className={`mood-card${selectedMood === m.key ? ' selected' : ''}`}
              onClick={() => { setSelectedMood(m.key); chirp(m.key === 'happy' || m.key === 'excited' || m.key === 'calm' ? 'happy' : m.key === 'sad' || m.key === 'lonely' || m.key === 'anxious' ? 'sad' : 'bored'); }}
            >
              <span className="emoji">{m.emoji}</span>
              <span className="label">{m.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <p style={{ fontWeight: 600, marginBottom: '10px' }}>Anything you want to write? (optional)</p>
        <textarea
          className="note-area"
          rows={4}
          placeholder="Today I felt... Kiwi is listening 🌿"
          value={note}
          onChange={e => setNote(e.target.value)}
          maxLength={500}
        />
      </div>

      {saved && <p className="success-msg">🌿 Kiwi saved your check-in! Thank you for sharing.</p>}

      <button
        className="btn btn-primary"
        onClick={save}
        disabled={!selectedMood || saving}
        style={{ width: '100%' }}
      >
        {saving ? 'Saving...' : 'Save check-in'}
      </button>
    </div>
  );
}
