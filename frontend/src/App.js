import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import HomePage from './pages/HomePage';
import CheckInPage from './pages/CheckInPage';
import HistoryPage from './pages/HistoryPage';
import ProfilePage from './pages/ProfilePage';
import BottomNav from './components/BottomNav';

function AppInner() {
  const { user, loading } = useAuth();
  const [page, setPage] = useState('home');

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', color:'var(--text-muted)', fontWeight:600 }}>
      🌿 Loading Kiwi...
    </div>
  );

  if (!user) return <AuthPage />;

  const pages = { home: <HomePage />, checkin: <CheckInPage />, history: <HistoryPage />, profile: <ProfilePage /> };

  return (
    <div className="app">
      {pages[page]}
      <BottomNav page={page} setPage={setPage} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}
