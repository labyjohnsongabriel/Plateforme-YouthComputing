// scripts/migrate-users.js
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

// Configuration pour les modules ES
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Charger les variables d'environnement
dotenv.config({ path: resolve(__dirname, '../.env') });

// Importer le modèle User
import User from '../src/api/v1/models/User.model.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/youthcomputing12';

const migrateUsers = async () => {
  try {
    console.log('🔄 Connexion à MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connecté à MongoDB');

    // Ajouter les champs manquants et synchroniser
    console.log('🔄 Migration des utilisateurs en cours...');

    const result = await User.updateMany(
      {},
      [
        {
          $set: {
            // Synchroniser status avec isActive
            status: {
              $cond: {
                if: { $eq: ['$isActive', true] },
                then: 'active',
                else: 'inactive'
              }
            },
            // Initialiser onlineStatus
            onlineStatus: { 
              $ifNull: ['$onlineStatus', 'offline'] 
            },
            // Initialiser lastSeen
            lastSeen: { 
              $ifNull: ['$lastSeen', new Date()] 
            },
            // Initialiser stats si absent
            stats: {
              $ifNull: ['$stats', {
                formations: 0,
                projects: 0,
                articles: 0,
                badges: 0,
                points: 0
              }]
            }
          }
        }
      ],
      { multi: true }
    );

    console.log(`✅ ${result.modifiedCount} utilisateurs migrés`);

    // Vérifier le résultat
    const users = await User.find({}, { 
      email: 1, 
      isActive: 1, 
      status: 1, 
      onlineStatus: 1,
      stats: 1
    });

    console.log('\n📊 Statistiques des utilisateurs:');
    const stats = users.reduce((acc, u) => {
      const status = u.status || 'unknown';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});

    Object.entries(stats).forEach(([status, count]) => {
      console.log(`  - ${status}: ${count}`);
    });

    console.log('\n📋 Détails des utilisateurs:');
    users.forEach(u => {
      console.log(`  - ${u.email}: isActive=${u.isActive}, status=${u.status}, online=${u.onlineStatus}`);
    });

    await mongoose.disconnect();
    console.log('\n✅ Migration terminée avec succès');
  } catch (error) {
    console.error('❌ Erreur lors de la migration:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
};

// Exécuter la migration
migrateUsers();