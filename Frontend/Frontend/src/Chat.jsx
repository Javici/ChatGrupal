import { useState, useEffect, useRef } from 'react';

export default function Chat({ token, username, roomId }) {
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [text, setText] = useState('');
  // Generamos un color único para el usuario actual
  const [myColor] = useState(`hsl(${Math.random() * 360}, 70%, 60%)`);
  
  // Referencia para el scroll automático
  const scrollRef = useRef(null);

  // Función para obtener Datos (Mensajes y Usuarios)
  const fetchData = async () => {
    if (!token) return;
    try {
      // 1. Obtener Mensajes
      const resMsg = await fetch('http://localhost:3001/messages', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (resMsg.ok) {
        const data = await resMsg.json();
        setMessages(data);
      } else if (resMsg.status === 401 || resMsg.status === 403) {
        window.location.reload();
      }

      // 2. Obtener Usuarios Conectados
      const resUsers = await fetch('http://localhost:3001/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (resUsers.ok) {
        const userData = await resUsers.json();
        setUsers(userData);
      }
    } catch (error) {
      console.error("Error en la conexión:", error);
    }
  };

  // Efecto para Polling (Cada 1 segundo)
  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 1000);
    return () => clearInterval(interval);
  }, [token]);

  // Efecto para Scroll Automático al recibir mensajes
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Enviar Mensaje
  const sendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    const res = await fetch('http://localhost:3001/messages', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify({ text, color: myColor })
    });

    if (res.ok) {
      setText('');
      fetchData(); // Actualización inmediata
    }
  };

  const copyInviteCode = () => {
    if (!roomId) return alert("No hay código disponible");
    navigator.clipboard.writeText(roomId);
    alert(`¡Código ${roomId} copiado! Envíalo a tu equipo.`);
  };

  return (
    <>
      {/* Cabecera con Info de Sala y Usuarios */}
      <div className="chat-header">
        <div>
          <strong style={{ fontSize: '1.1rem' }}>Sala: {roomId || '...'}</strong>
          <span style={{ fontSize: '0.75rem', display: 'block', color: '#22c55e' }}>
            ● {users.length} {users.length === 1 ? 'conectado' : 'conectados'}
          </span>
        </div>
        <button className="secondary" onClick={copyInviteCode}>
          Copiar ID 📋
        </button>
      </div>

      {/* Lista Horizontal de Usuarios */}
      <div style={{ 
        padding: '8px 15px', 
        borderBottom: '1px solid var(--border)', 
        display: 'flex', 
        gap: '8px', 
        overflowX: 'auto',
        background: '#fcfcfc',
        minHeight: '35px'
      }}>
        {users.map((u, idx) => (
          <span key={idx} style={{
            fontSize: '0.7rem',
            background: u === username ? 'var(--primary)' : '#e2e8f0',
            color: u === username ? 'white' : '#475569',
            padding: '2px 10px',
            borderRadius: '12px',
            whiteSpace: 'nowrap',
            fontWeight: '500'
          }}>
            {u} {u === username && '(tú)'}
          </span>
        ))}
      </div>

      {/* Contenedor de Mensajes */}
      <div className="messages-container" ref={scrollRef}>
        {messages.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '20px' }}>
            Los mensajes aparecen aquí y se borran tras 20s.
          </p>
        ) : (
          messages.map((m) => (
            <div 
              key={m.id} 
              className={`message-bubble ${m.user === username ? 'mine' : 'other'}`}
            >
              <span 
                className="message-user" 
                style={{ color: m.user === username ? '#fff' : m.color }}
              >
                {m.user}
              </span>
              {m.text}
            </div>
          ))
        )}
      </div>

      {/* Input de Chat */}
      <form className="chat-input-area" onSubmit={sendMessage}>
        <input 
          placeholder="Escribir mensaje..." 
          value={text} 
          onChange={(e) => setText(e.target.value)}
          autoFocus
        />
        <button type="submit" disabled={!text.trim()}>
          Enviar
        </button>
      </form>
    </>
  );
}