// scripts/fix-usernames.js
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

import User from '../src/api/v1/models/User.model.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/youthcomputing12';

const fixUsernames = async () => {
    try {
        console.log('🔄 Connexion à MongoDB...');
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connecté à MongoDB');

        // ✅ 1. Trouver les utilisateurs avec username problématique
        console.log('\n📊 Recherche des utilisateurs avec username problématique...');
        const users = await User.find({
            $or: [
                { username: null },
                { username: { $exists: false } },
                { username: '' }
            ]
        });

        console.log(`   ${users.length} utilisateurs trouvés`);

        let fixed = 0;
        for (const user of users) {
            // Générer un username unique
            const baseUsername = `${user.firstName.toLowerCase()}.${user.lastName.toLowerCase()}`
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .replace(/[^a-z0-9.]/g, '');

            let username = baseUsername;
            let counter = 1;
            
            while (await User.findOne({ username, _id: { $ne: user._id } })) {
                username = `${baseUsername}${counter}`;
                counter++;
            }

            user.username = username;
            await user.save();
            fixed++;
            console.log(`   ✅ ${user.email} -> ${username}`);
        }

        console.log(`\n✅ ${fixed} utilisateurs corrigés`);

        // ✅ 2. Vérifier le résultat
        const updatedUsers = await User.find({}, { email: 1, username: 1 });
        console.log('\n📊 Résultat:');
        updatedUsers.forEach(u => {
            console.log(`   - ${u.email}: ${u.username || 'N/A'}`);
        });

        await mongoose.disconnect();
        console.log('\n✅ Terminé');
    } catch (error) {
        console.error('❌ Erreur:', error);
        await mongoose.disconnect();
        process.exit(1);
    }
};

fixUsernames();