import { useState } from 'react';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('http://localhost:3001/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Enviamos el código aunque esté vacío; el backend decidirá si crea sala o une
        body: JSON.stringify({ username, code: code.trim().toUpperCase() })
      });

      if (res.ok) {
        const data = await res.json();
        // Pasamos token, nombre y el ID de la sala al componente padre (App.jsx)
        onLogin(data.token, username, data.roomId);
      } else {
        const errorText = await res.text();
        alert(`Error: ${errorText}`);
      }
    } catch (err) {
      alert("No se pudo conectar con el servidor. ¿Está encendido el backend?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-screen">
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <h2 style={{ fontSize: '2rem', color: 'var(--primary)', margin: '0' }}>StartupChat</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Comunicación efímera y segura
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-main)' }}>
            Nombre de usuario
          </label>
          <input 
            type="text"
            placeholder="Ej. Alex" 
            required 
            value={username}
            onChange={e => setUsername(e.target.value)} 
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-main)' }}>
            Código de invitación (Opcional)
          </label>
          <input 
            type="text"
            placeholder="Ej. XJ92LK" 
            value={code}
            maxLength={6}
            style={{ textTransform: 'uppercase' }}
            onChange={e => setCode(e.target.value)} 
          />
          <small style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
            Si lo dejas vacío, se creará un chat nuevo.
          </small>
        </div>

        <button type="submit" disabled={loading} style={{ marginTop: '10px' }}>
          {loading ? 'Entrando...' : 'Entrar al Chat'}
        </button>
      </form>

      <div style={{ marginTop: '30px', textAlign: 'center', borderTop: '1px solid var(--border)', paddingTop: '20px' }}>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
          Nota: Los mensajes se autodestruyen cada 20 segundos y no se guarda registro permanente.
        </p>
      </div>
    </div>
  );
}