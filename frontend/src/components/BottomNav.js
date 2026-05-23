export default function BottomNav({ page, setPage }) {
  const items = [
    { key: 'home', label: 'Kiwi', icon: (
      <svg viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
    )},
    { key: 'checkin', label: 'Check-in', icon: (
      <svg viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>
    )},
    { key: 'history', label: 'History', icon: (
      <svg viewBox="0 0 24 24"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
    )},
    { key: 'profile', label: 'Profile', icon: (
      <svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
    )},
  ];

  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      {items.map(item => (
        <button
          key={item.key}
          className={`nav-item${page === item.key ? ' active' : ''}`}
          onClick={() => setPage(item.key)}
          aria-current={page === item.key ? 'page' : undefined}
        >
          {item.icon}
          {item.label}
        </button>
      ))}
    </nav>
  );
}
