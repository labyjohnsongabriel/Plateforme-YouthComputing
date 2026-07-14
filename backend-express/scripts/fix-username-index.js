// scripts/fix-username-index.js
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/youthcomputing12';

const fixUsernameIndex = async () => {
  try {
    console.log('🔄 Connexion à MongoDB...');
    const conn = await mongoose.connect(MONGODB_URI);
    console.log('✅ Connecté à MongoDB');

    const db = conn.connection.db;
    const collection = db.collection('users');

    // ✅ 1. Voir tous les index
    const indexes = await collection.indexes();
    console.log('\n📊 Index existants:');
    indexes.forEach(idx => {
      console.log(`  - ${idx.name}: ${JSON.stringify(idx.key)}`);
    });

    // ✅ 2. Supprimer l'index username s'il existe
    const usernameIndex = indexes.find(idx => idx.name === 'username_1' || idx.name === 'username_unique_sparse');
    if (usernameIndex) {
      await collection.dropIndex(usernameIndex.name);
      console.log(`✅ Index ${usernameIndex.name} supprimé`);
    } else {
      console.log('ℹ️ Index username non trouvé');
    }

    // ✅ 3. Mettre à jour les utilisateurs avec username vide
    const usersWithEmptyUsername = await collection.find({
      $or: [
        { username: '' },
        { username: null },
        { username: { $exists: false } }
      ]
    }).toArray();

    console.log(`📊 ${usersWithEmptyUsername.length} utilisateurs avec username vide`);

    // ✅ 4. Créer un nouvel index avec sparse: true
    await collection.createIndex(
      { username: 1 },
      { 
        unique: true, 
        sparse: true,
        name: 'username_unique_sparse'
      }
    );
    console.log('✅ Nouvel index username_unique_sparse créé');

    // ✅ 5. Vérifier les index
    const newIndexes = await collection.indexes();
    console.log('\n📊 Nouveaux index:');
    newIndexes.forEach(idx => {
      console.log(`  - ${idx.name}: ${JSON.stringify(idx.key)}`);
    });

    await mongoose.disconnect();
    console.log('\n✅ Opération terminée');
  } catch (error) {
    console.error('❌ Erreur:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
};

fixUsernameIndex();