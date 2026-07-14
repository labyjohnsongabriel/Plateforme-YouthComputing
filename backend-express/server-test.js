// backend-express/server-test.js
import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 5002;

console.log(`🚀 Démarrage du serveur de test sur le port ${PORT}...`);

// ✅ Configuration CORS complète
app.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

app.use(express.json());

// 📊 Log des requêtes
app.use((req, res, next) => {
    console.log(`📡 ${req.method} ${req.url}`);
    next();
});

// 🏥 Route de santé
app.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// 🧪 Route de test
app.get('/api/v1/test', (req, res) => {
    res.json({
        success: true,
        message: 'API is working!',
        timestamp: new Date().toISOString()
    });
});

// 📚 Données mockées
const mockFormations = [
    {
        _id: '1',
        title: 'Développement Web Full Stack',
        slug: 'developpement-web-full-stack',
        description: 'Apprenez à créer des applications web complètes avec React, Node.js et MongoDB',
        shortDescription: 'Formation complète de développement web',
        category: 'web',
        level: 'intermediaire',
        duration: { value: 3, unit: 'months' },
        price: { amount: 150000, isFree: false, currency: 'Ar' },
        isPublished: true,
        isFeatured: true,
        stats: { students: 45, rating: 4.8, totalSessions: 3 },
        prerequisites: ['Connaissances de base en HTML/CSS', 'Notions de JavaScript'],
        objectives: ['Maîtriser React', 'Créer des API avec Node.js', 'Déployer des applications'],
        maxParticipants: 30,
        createdBy: { firstName: 'Admin', lastName: 'Test', email: 'admin@test.com' },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    },
    {
        _id: '2',
        title: 'Data Science et Intelligence Artificielle',
        slug: 'data-science-ia',
        description: 'Formation complète en data science avec Python, TensorFlow et analyse de données',
        shortDescription: 'Devenez expert en data science',
        category: 'data',
        level: 'avance',
        duration: { value: 6, unit: 'months' },
        price: { amount: 250000, isFree: false, currency: 'Ar' },
        isPublished: true,
        isFeatured: true,
        stats: { students: 28, rating: 4.9, totalSessions: 4 },
        prerequisites: ['Python', 'Statistiques de base'],
        objectives: ['Maîtriser le machine learning', 'Analyse de données complexes'],
        maxParticipants: 25,
        createdBy: { firstName: 'Admin', lastName: 'Test', email: 'admin@test.com' },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    },
    {
        _id: '3',
        title: 'Design UX/UI',
        slug: 'design-ux-ui',
        description: 'Apprenez les principes du design d\'expérience utilisateur et d\'interface',
        shortDescription: 'Formation en design UX/UI',
        category: 'design',
        level: 'debutant',
        duration: { value: 2, unit: 'months' },
        price: { amount: 0, isFree: true, currency: 'Ar' },
        isPublished: true,
        isFeatured: false,
        stats: { students: 78, rating: 4.6, totalSessions: 2 },
        prerequisites: ['Aucun prérequis'],
        objectives: ['Maîtriser Figma', 'Comprendre les principes UX'],
        maxParticipants: 40,
        createdBy: { firstName: 'Admin', lastName: 'Test', email: 'admin@test.com' },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    }
];

// 📚 Route formations avec filtres et pagination
app.get('/api/v1/formations', (req, res) => {
    console.log('📚 GET /formations with query:', req.query);
    
    let filtered = [...mockFormations];
    const { category, level, isFeatured, isFree, search, page = 1, limit = 10 } = req.query;

    if (category) filtered = filtered.filter(f => f.category === category);
    if (level) filtered = filtered.filter(f => f.level === level);
    if (isFeatured === 'true') filtered = filtered.filter(f => f.isFeatured);
    if (isFree === 'true') filtered = filtered.filter(f => f.price.isFree);
    if (search) {
        const s = search.toLowerCase();
        filtered = filtered.filter(f => 
            f.title.toLowerCase().includes(s) ||
            f.description.toLowerCase().includes(s)
        );
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const start = (pageNum - 1) * limitNum;
    const end = start + limitNum;
    const paginated = filtered.slice(start, end);

    res.json({
        success: true,
        data: paginated,
        pagination: {
            page: pageNum,
            limit: limitNum,
            total: filtered.length,
            pages: Math.ceil(filtered.length / limitNum),
            hasNext: pageNum < Math.ceil(filtered.length / limitNum),
            hasPrev: pageNum > 1
        }
    });
});

// 📅 Route sessions
app.get('/api/v1/formations/:id/sessions', (req, res) => {
    const { id } = req.params;
    console.log(`📅 GET /formations/${id}/sessions`);
    
    const sessions = [
        {
            _id: '101',
            formation: id,
            title: 'Session 1 - Introduction',
            startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
            endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
            maxStudents: 30,
            currentStudents: 15,
            status: 'planifiee',
            availableSpots: 15,
            isFull: false
        }
    ];

    res.json({
        success: true,
        data: sessions,
        pagination: {
            page: 1,
            limit: 10,
            total: sessions.length,
            pages: 1
        }
    });
});

// 🏷️ Route catégories
app.get('/api/v1/formations/categories', (req, res) => {
    const categories = [
        { _id: 'web', name: 'Développement Web', count: 12, icon: '🌐' },
        { _id: 'data', name: 'Data Science', count: 8, icon: '📊' },
        { _id: 'design', name: 'Design UX/UI', count: 6, icon: '🎨' },
        { _id: 'cybersecurite', name: 'Cybersécurité', count: 4, icon: '🔒' },
        { _id: 'cloud', name: 'Cloud Computing', count: 5, icon: '☁️' },
        { _id: 'marketing', name: 'Marketing Digital', count: 3, icon: '📱' }
    ];

    res.json({
        success: true,
        data: categories
    });
});

// 🏆 Route formations en vedette
app.get('/api/v1/formations/featured', (req, res) => {
    const featured = mockFormations.filter(f => f.isFeatured);
    res.json({
        success: true,
        data: featured
    });
});

// 📊 Route statistiques
app.get('/api/v1/formations/:id/statistics', (req, res) => {
    res.json({
        success: true,
        data: {
            totalStudents: 150,
            activeStudents: 45,
            completedStudents: 89,
            completionRate: 75,
            certificatesIssued: 67,
            totalRevenue: 2500000,
            averageRating: 4.7,
            totalSessions: 12,
            sessionsByStatus: {
                planifiees: 3,
                enCours: 2,
                terminees: 5,
                annulees: 2
            }
        }
    });
});

// 🚀 Démarrer le serveur
app.listen(PORT, () => {
    console.log(`\n✅ Backend de test démarré avec succès!`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`🚀 URL: http://localhost:${PORT}`);
    console.log(`🏥 Health: http://localhost:${PORT}/health`);
    console.log(`📚 Formations: http://localhost:${PORT}/api/v1/formations`);
    console.log(`🧪 Test: http://localhost:${PORT}/api/v1/test`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`\n📋 Endpoints disponibles:`);
    console.log(`  GET  /api/v1/formations`);
    console.log(`  GET  /api/v1/formations/:id`);
    console.log(`  GET  /api/v1/formations/slug/:slug`);
    console.log(`  GET  /api/v1/formations/featured`);
    console.log(`  GET  /api/v1/formations/categories`);
    console.log(`  GET  /api/v1/formations/:id/sessions`);
    console.log(`  GET  /api/v1/formations/:id/statistics`);
    console.log(`\n💡 Appuyez sur Ctrl+C pour arrêter\n`);
});