import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, logout, api } = useAuth();

  const clearMemory = async () => {
    if (window.confirm('Clear all of Kiwi\'s memories about you?')) {
      await api('/memories', { method: 'POST', body: JSON.stringify({ memories: [] }) });
      window.location.reload();
    }
  };

  const clearConversation = async () => {
    if (window.confirm('Clear conversation history?')) {
      await api('/conversation/clear', { method: 'POST' });
    }
  };

  const initials = user?.email?.slice(0,2).toUpperCase() || '??';

  return (
    <div className="profile-page">
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div className="profile-avatar">{initials}</div>
        <div>
          <div className="profile-name">Your profile</div>
          <div className="profile-email">{user?.email}</div>
        </div>
      </div>

      <div className="card-section">
        <h3>Privacy & data</h3>
        <button className="btn btn-danger" onClick={clearMemory} style={{ width: '100%' }}>
          Clear Kiwi's memories
        </button>
        <button className="btn btn-danger" onClick={clearConversation} style={{ width: '100%' }}>
          Clear conversation history
        </button>
      </div>

      <div className="card-section">
        <h3>Account</h3>
        <button className="btn btn-primary" onClick={logout} style={{ width: '100%', background: 'var(--text)', color:'white' }}>
          Log out
        </button>
      </div>

      <p style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>
        Kiwi loves you and will always be here 🌿
      </p>
    </div>
  );
}
