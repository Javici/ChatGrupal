const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

const SECRET_KEY = "startup_secret_key_ultra_secure";

// Memoria volátil: Diccionario de salas
// Cada sala tendrá sus propios mensajes y usuarios
let rooms = {};

/**
 * Lógica de Limpieza Automática
 * Se ejecuta cada 1 segundo para mantener la privacidad y liberar memoria.
 */
setInterval(() => {
    const now = Date.now();
    
    Object.keys(rooms).forEach(roomId => {
        // 1. Eliminar mensajes con más de 20 segundos de antigüedad
        rooms[roomId].messages = rooms[roomId].messages.filter(m => now - m.timestamp < 20000);
        
        // 2. Eliminar usuarios inactivos por más de 20 minutos
        rooms[roomId].users = rooms[roomId].users.filter(u => now - u.lastActivity < 20 * 60000);
        
        // 3. (Opcional) Si la sala está vacía y no tiene mensajes, podrías borrarla:
        if (rooms[roomId].users.length === 0 && rooms[roomId].messages.length === 0) {
            delete rooms[roomId];
        }
    });
}, 1000);

// Middleware para proteger rutas
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.sendStatus(401);

    jwt.verify(token, SECRET_KEY, (err, decoded) => {
        if (err) return res.sendStatus(403);
        
        // Actualizar actividad del usuario para evitar expulsión por inactividad
        if (rooms[decoded.roomId]) {
            const user = rooms[decoded.roomId].users.find(u => u.username === decoded.username);
            if (user) user.lastActivity = Date.now();
        }
        
        req.user = decoded;
        next();
    });
};

// --- ENDPOINTS ---

// Acceso al chat (Crea sala nueva o se une a una existente)
app.post('/login', (req, res) => {
    const { username, code } = req.body;
    let roomId = code?.trim().toUpperCase();

    // Si no se envía código o la sala no existe, creamos una nueva
    if (!roomId || !rooms[roomId]) {
        roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
        rooms[roomId] = {
            users: [],
            messages: []
        };
    }

    // Crear token incluyendo el roomId
    const token = jwt.sign({ username, roomId }, SECRET_KEY, { expiresIn: '20m' });
    
    // Registrar usuario en la sala
    rooms[roomId].users.push({ 
        username, 
        lastActivity: Date.now() 
    });

    res.json({ token, roomId, username });
});

// Obtener mensajes de la sala actual
app.get('/messages', authenticateToken, (req, res) => {
    const { roomId } = req.user;
    if (!rooms[roomId]) return res.json([]);
    res.json(rooms[roomId].messages);
});

// Enviar un mensaje
app.post('/messages', authenticateToken, (req, res) => {
    const { roomId, username } = req.user;
    const { text, color } = req.body;

    if (!rooms[roomId]) return res.status(404).send("Sala no encontrada");

    const newMessage = {
        id: Date.now() + Math.random(),
        user: username,
        text,
        color: color || '#6366f1',
        timestamp: Date.now()
    };

    rooms[roomId].messages.push(newMessage);
    res.status(201).json(newMessage);
});


app.get('/users', authenticateToken, (req, res) => {
    const { roomId } = req.user;
    if (!rooms[roomId]) return res.json([]);

    // Usamos Set para evitar nombres duplicados en la lista visual
    const uniqueUsernames = [...new Set(rooms[roomId].users.map(u => u.username))];
    res.json(uniqueUsernames);
});
const PORT = 3001;
app.listen(PORT, () => {
    console.log(`🚀 Servidor de chat corriendo en http://localhost:${PORT}`);
    console.log(`Mensajes se auto-destruyen en 20s | Inactividad: 20min`);
});