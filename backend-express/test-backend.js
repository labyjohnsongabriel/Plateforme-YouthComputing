// backend/src/server-test.js - Version minimaliste pour tester
import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 5001;

app.use(cors({
    origin: '*',
    credentials: true,
}));
app.use(express.json());

// Routes de santé
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        message: '🚀 Backend opérationnel',
        timestamp: new Date().toISOString(),
    });
});

app.get('/ping', (req, res) => {
    res.send('pong');
});

// Route de login simulée
app.post('/api/v1/auth/login', (req, res) => {
    console.log('🔄 Login reçu:', req.body);
    
    const { email, password } = req.body;
    
    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: 'Email et mot de passe requis',
        });
    }

    // Simuler un utilisateur
    const user = {
        _id: '123456789',
        firstName: 'Test',
        lastName: 'User',
        email: email,
        role: 'user',
        isActive: true,
        isEmailVerified: true,
        phone: '0612345678',
        city: 'Paris',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };

    res.json({
        success: true,
        message: 'Connexion réussie',
        accessToken: `token_${Date.now()}`,
        refreshToken: `refresh_${Date.now()}`,
        user: user,
    });
});

app.listen(PORT, () => {
    console.log(`🚀 Serveur test démarré sur http://localhost:${PORT}`);
    console.log(`📡 Health: http://localhost:${PORT}/health`);
    console.log(`📡 Login: http://localhost:${PORT}/api/v1/auth/login`);
});