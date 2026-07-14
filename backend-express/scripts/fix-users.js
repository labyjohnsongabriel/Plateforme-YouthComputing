// scripts/fix-users.js
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

import User from '../src/api/v1/models/User.model.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/youthcomputing12';

const fixUsers = async () => {
  try {
    console.log('🔄 Connexion à MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connecté à MongoDB');

    // ✅ 1. Trouver tous les utilisateurs avec username vide ou null
    const usersWithEmptyUsername = await User.find({
      $or: [
        { username: '' },
        { username: null },
        { username: { $exists: false } }
      ]
    });

    console.log(`📊 ${usersWithEmptyUsername.length} utilisateurs avec username vide`);

    // ✅ 2. Corriger les utilisateurs avec username vide
    let fixedCount = 0;
    for (const user of usersWithEmptyUsername) {
      const baseUsername = `${user.firstName.toLowerCase()}.${user.lastName.toLowerCase()}`
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9.]/g, '');

      let username = baseUsername;
      let counter = 1;
      
      // Vérifier si le username existe déjà
      while (await User.findOne({ username, _id: { $ne: user._id } })) {
        username = `${baseUsername}${counter}`;
        counter++;
      }

      user.username = username;
      await user.save();
      fixedCount++;
      console.log(`✅ ${user.email} -> username: ${username}`);
    }

    // ✅ 3. Vérifier le résultat
    const users = await User.find({}, { 
      email: 1, 
      username: 1, 
      isActive: 1, 
      status: 1 
    });

    console.log('\n📊 Utilisateurs après correction:');
    users.forEach(u => {
      console.log(`  - ${u.email}: username=${u.username || 'N/A'}, status=${u.status}`);
    });

    console.log(`\n✅ ${fixedCount} utilisateurs corrigés`);
    await mongoose.disconnect();
    console.log('✅ Terminé');
  } catch (error) {
    console.error('❌ Erreur:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
};

fixUsers();