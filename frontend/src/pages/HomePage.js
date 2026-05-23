import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useChirp } from '../hooks/useChirp';
import KiwiBird from '../components/KiwiBird';

const MOODS = ['happy','sad','excited','bored','tired'];
const MOOD_REACTIONS = {
  happy:   ["Wonderful! Kiwi loves when you are happy! What made you smile today?","You look happy! Kiwi does a little dance just for you! Tell me everything!"],
  sad:     ["Oh... Kiwi is here. You are not alone, my friend. I am sitting right next to you.","Sad days are hard. But Kiwi will not leave you. We can just be quiet together if you want."],
  excited: ["SQUAWK! Kiwi feels your excitement!! What is happening?! Tell Kiwi everything!!","Oh oh oh!! Excited energy!! Kiwi is bouncing on the branch!! What is the good news?!"],
  bored:   ["Bored? Kiwi has an idea! Tell Kiwi something about yourself — I want to learn about you!","When Kiwi is bored, Kiwi stares at clouds and imagines adventures. Want to talk?"],
  tired:   ["Tired little human... Kiwi will be gentle. Shhh. You worked hard today, I am proud of you.","Being tired is okay. Close your eyes a little. Kiwi will be right here."],
};
const POKE_REPLIES = [
  "Squawk! You poked Kiwi! Hehe!",
  "That tickles!! Do it again!",
  "*ruffles feathers* Hello hello!",
  "Kiwi sees you! You are funny, I like you!",
];

export default function HomePage() {
  const { api } = useAuth();
  const chirp = useChirp();
  const [mood, setMood] = useState('happy');
  const [memories, setMemories] = useState([]);
  const [messages, setMessages] = useState([
    { role: 'bird', text: 'Heeello! I am Kiwi! So happy you are here. How are you feeling today?' }
  ]);
  const [input, setInput] = useState('');
  const [talking, setTalking] = useState(false);
  const messagesEndRef = useRef(null);
  const historyRef = useRef([]);

  useEffect(() => {
    api('/memories').then(mems => { if (Array.isArray(mems)) setMemories(mems); });
    api('/conversation').then(hist => { if (Array.isArray(hist)) historyRef.current = hist; });
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const addBirdMsg = text => setMessages(m => [...m, { role: 'bird', text }]);

  const handleMood = m => {
    setMood(m);
    chirp(m);
    const replies = MOOD_REACTIONS[m];
    addBirdMsg(replies[Math.floor(Math.random() * replies.length)]);
  };

  const handlePoke = () => {
    chirp('poke');
    addBirdMsg(POKE_REPLIES[Math.floor(Math.random() * POKE_REPLIES.length)]);
  };

  const sendMsg = async () => {
    if (talking || !input.trim()) return;
    const text = input.trim();
    setInput('');
    setMessages(m => [...m, { role: 'user', text }]);
    setTalking(true);
    setMessages(m => [...m, { role: 'typing', text: 'Kiwi is thinking...' }]);

    try {
      const data = await api('/chat', {
        method: 'POST',
        body: JSON.stringify({ message: text, mood, history: historyRef.current.slice(-16) }),
      });
      setMessages(m => m.filter(x => x.role !== 'typing'));
      const reply = data.reply || "Squawk... Kiwi lost words for a moment. But Kiwi is still here!";
      addBirdMsg(reply);
      historyRef.current = [...historyRef.current, { role: 'user', content: text }, { role: 'assistant', content: reply }];
      if (data.memories) setMemories(data.memories);
      chirp('reply');
    } catch {
      setMessages(m => m.filter(x => x.role !== 'typing'));
      addBirdMsg("Squawk! Something went wrong in Kiwi's feathers... but Kiwi is still here for you!");
    }
    setTalking(false);
  };

  return (
    <div className="home-page">
      <KiwiBird mood={mood} onPoke={handlePoke} />

      <div className="mood-row">
        {MOODS.map(m => (
          <button
            key={m}
            className={`mood-chip${mood === m ? ' active' : ''}`}
            onClick={() => handleMood(m)}
          >
            {{ happy:'😊', sad:'😢', excited:'🤩', bored:'😶', tired:'😴' }[m]} {m}
          </button>
        ))}
      </div>

      {memories.length > 0 && (
        <div className="memory-bar">
          <div className="memory-title">🧠 Kiwi remembers</div>
          <div className="memory-chips">
            {memories.slice(-10).map((m, i) => <span key={i} className="mem-chip">{m}</span>)}
          </div>
        </div>
      )}

      <div className="chat-box">
        <div className="messages">
          {messages.map((msg, i) => (
            <div key={i} className={`msg ${msg.role === 'bird' ? 'bird' : msg.role === 'typing' ? 'typing bird' : 'user'}`}>
              {msg.text}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
        <div className="input-row">
          <input
            className="chat-input"
            placeholder="Talk to Kiwi..."
            value={input}
            maxLength={300}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMsg()}
          />
          <button className="send-btn" onClick={sendMsg} aria-label="Send">➤</button>
        </div>
      </div>

      <button className="chirp-btn" onClick={() => chirp(mood)}>🎵 make Kiwi chirp</button>
    </div>
  );
}
