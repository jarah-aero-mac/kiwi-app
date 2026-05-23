import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const MOOD_EMOJI = {
  happy:'😊', excited:'🤩', sad:'😢', bored:'😶', tired:'😴',
  anxious:'😰', calm:'😌', angry:'😤', lonely:'🥺',
};

function formatDate(str) {
  return new Date(str).toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function HistoryPage() {
  const { api } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/moods').then(data => {
      if (Array.isArray(data)) setLogs(data);
      setLoading(false);
    });
  }, []);

  const moodCounts = logs.reduce((acc, l) => {
    acc[l.mood] = (acc[l.mood] || 0) + 1;
    return acc;
  }, {});
  const topMood = Object.entries(moodCounts).sort((a,b) => b[1]-a[1])[0];

  if (loading) return <div className="history-page"><p style={{color:'var(--text-muted)'}}>Loading...</p></div>;

  return (
    <div className="history-page">
      <div>
        <h2>Mood history</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Your emotional journey with Kiwi</p>
      </div>

      {logs.length > 0 && (
        <div style={{ display: 'flex', gap: 10 }}>
          <div style={{ flex:1, background:'var(--card)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'14px', textAlign:'center' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:6 }}>Check-ins</div>
            <div style={{ fontSize: 24, fontWeight: 800, color:'var(--green-dark)' }}>{logs.length}</div>
          </div>
          {topMood && (
            <div style={{ flex:1, background:'var(--card)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'14px', textAlign:'center' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:6 }}>Most felt</div>
              <div style={{ fontSize: 24 }}>{MOOD_EMOJI[topMood[0]] || '💚'}</div>
              <div style={{ fontSize: 13, fontWeight: 700, color:'var(--text-muted)', textTransform:'capitalize' }}>{topMood[0]}</div>
            </div>
          )}
        </div>
      )}

      {logs.length === 0 ? (
        <div className="empty-state">
          <span style={{ fontSize: '3rem' }}>🌿</span>
          <p>No check-ins yet. Head to the check-in tab to start tracking your mood!</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {logs.map((log, i) => (
            <div key={i} className="mood-log-item">
              <span className="log-emoji">{MOOD_EMOJI[log.mood] || '💚'}</span>
              <div className="log-info">
                <span className="log-mood">{log.mood}</span>
                {log.note && <span className="log-note">"{log.note}"</span>}
                <span className="log-date">{formatDate(log.logged_at)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
