import { useState, useRef } from 'react';

const MOOD_COLORS = {
  happy:   { body: '#5DCAA5', wing: '#1D9E75', blush: 0.5 },
  sad:     { body: '#85B7EB', wing: '#378ADD', blush: 0 },
  excited: { body: '#F0997B', wing: '#D85A30', blush: 0.85 },
  bored:   { body: '#B4B2A9', wing: '#888780', blush: 0 },
  tired:   { body: '#AFA9EC', wing: '#7F77DD', blush: 0.2 },
};

export default function KiwiBird({ mood = 'happy', onPoke, size = 130 }) {
  const [hopping, setHopping] = useState(false);
  const [notes, setNotes] = useState([]);
  const noteId = useRef(0);

  const colors = MOOD_COLORS[mood] || MOOD_COLORS.happy;

  const handlePoke = () => {
    if (!hopping) {
      setHopping(true);
      setTimeout(() => setHopping(false), 500);
    }
    const id = ++noteId.current;
    const note = ['♪','♫','♩','♬'][Math.floor(Math.random() * 4)];
    const x = 20 + Math.random() * 80;
    setNotes(n => [...n, { id, note, x }]);
    setTimeout(() => setNotes(n => n.filter(i => i.id !== id)), 950);
    onPoke?.();
  };

  const beakPoints = mood === 'sad'
    ? '65,64 58,58 72,58'
    : '65,58 58,64 72,64';

  return (
    <div className="bird-section" onClick={handlePoke} style={{ position: 'relative' }}>
      {notes.map(n => (
        <span
          key={n.id}
          className="note-float"
          style={{ left: n.x + 'px', top: 0 }}
        >{n.note}</span>
      ))}
      <svg
        className={`bird-svg${hopping ? ' hopping' : ''}`}
        width={size}
        height={size * 1.08}
        viewBox="0 0 130 140"
        xmlns="http://www.w3.org/2000/svg"
      >
        <ellipse cx="65" cy="90" rx="38" ry="32" fill={colors.body} />
        <circle cx="65" cy="52" r="24" fill={colors.body} />
        <circle cx="56" cy="48" r="7" fill="white" />
        <circle cx="74" cy="48" r="7" fill="white" />
        <circle cx="57" cy="48" r="4" fill="#2C2C2A" />
        <circle cx="75" cy="48" r="4" fill="#2C2C2A" />
        <circle cx="58.5" cy="46.5" r="1.5" fill="white" />
        <circle cx="76.5" cy="46.5" r="1.5" fill="white" />
        <polygon points={beakPoints} fill="#EF9F27" />
        <ellipse cx="32" cy="93" rx="10" ry="18" fill={colors.wing} transform="rotate(-15 32 93)" />
        <ellipse cx="98" cy="93" rx="10" ry="18" fill={colors.wing} transform="rotate(15 98 93)" />
        <line x1="53" y1="120" x2="44" y2="135" stroke="#EF9F27" strokeWidth="3" strokeLinecap="round" />
        <line x1="53" y1="120" x2="50" y2="136" stroke="#EF9F27" strokeWidth="3" strokeLinecap="round" />
        <line x1="53" y1="120" x2="57" y2="136" stroke="#EF9F27" strokeWidth="3" strokeLinecap="round" />
        <line x1="77" y1="120" x2="68" y2="135" stroke="#EF9F27" strokeWidth="3" strokeLinecap="round" />
        <line x1="77" y1="120" x2="74" y2="136" stroke="#EF9F27" strokeWidth="3" strokeLinecap="round" />
        <line x1="77" y1="120" x2="81" y2="136" stroke="#EF9F27" strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="58" cy="30" rx="4" ry="9" fill={colors.wing} transform="rotate(-20 58 30)" />
        <ellipse cx="65" cy="27" rx="4" ry="10" fill={colors.wing} />
        <ellipse cx="72" cy="30" rx="4" ry="9" fill={colors.wing} transform="rotate(20 72 30)" />
        <ellipse cx="46" cy="54" rx="6" ry="4" fill="#F0997B" opacity={colors.blush} />
        <ellipse cx="84" cy="54" rx="6" ry="4" fill="#F0997B" opacity={colors.blush} />
      </svg>
      <span className="mood-label">{mood} {
        {happy:'😊',sad:'😢',excited:'🤩',bored:'😶',tired:'😴'}[mood]
      }</span>
    </div>
  );
}
