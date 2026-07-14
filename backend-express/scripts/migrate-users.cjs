// scripts/migrate-users.cjs
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

// Importer le modèle User (version CommonJS)
const User = require('../src/api/v1/models/User.model.js').default || require('../src/api/v1/models/User.model.js');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/youthcomputing12';

async function migrateUsers() {
  try {
    console.log('🔄 Connexion à MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connecté à MongoDB');

    const result = await User.updateMany(
      {},
      {
        $set: {
          status: 'active',
          onlineStatus: 'online',
          lastSeen: new Date(),
          stats: {
            formations: 0,
            projects: 0,
            articles: 0,
            badges: 0,
            points: 0
          }
        }
      }
    );

    console.log(`✅ ${result.modifiedCount} utilisateurs migrés`);

    await mongoose.disconnect();
    console.log('✅ Migration terminée');
  } catch (error) {
    console.error('❌ Erreur:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

migrateUsers();