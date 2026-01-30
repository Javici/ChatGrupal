import { useState } from 'react';
import Login from './Login';
import Chat from './Chat';
import './index.css';

function App() {
  const [session, setSession] = useState(null);

  // Esta función recibe los 3 datos clave del servidor
  const handleLogin = (token, username, roomId) => {
    console.log("Sesión iniciada en sala:", roomId);
    setSession({ token, username, roomId });
  };

  return (
    <div className="app-container">
      {!session ? (
        <Login onLogin={handleLogin} />
      ) : (
        <Chat 
          token={session.token} 
          username={session.username} 
          roomId={session.roomId} 
        />
      )}
    </div>
  );
}

export default App;