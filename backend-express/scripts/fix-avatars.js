// scripts/fix-avatars.js
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

import User from '../src/api/v1/models/User.model.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/youthcomputing12';
const BASE_URL = process.env.BASE_URL || 'http://localhost:5000';

const fixAvatars = async () => {
    try {
        console.log('🔄 Connexion à MongoDB...');
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connecté à MongoDB');

        // ✅ 1. Trouver tous les utilisateurs avec un avatar
        const users = await User.find({
            avatar: { $exists: true, $ne: null }
        });

        console.log(`📊 ${users.length} utilisateurs avec avatar trouvés`);

        let fixed = 0;

        for (const user of users) {
            let needsFix = false;

            // Si l'avatar est un objet avec url
            if (typeof user.avatar === 'object' && user.avatar !== null) {
                // Vérifier si l'URL est complète
                if (user.avatar.url) {
                    // Si l'URL est relative, ajouter BASE_URL
                    if (!user.avatar.url.startsWith('http')) {
                        user.avatar.url = `${BASE_URL}${user.avatar.url}`;
                        needsFix = true;
                    }
                    // Si publicId n'existe pas, le créer
                    if (!user.avatar.publicId) {
                        user.avatar.publicId = path.basename(user.avatar.url);
                        needsFix = true;
                    }
                }
                // Si l'avatar est un objet sans url mais avec publicId
                else if (user.avatar.publicId) {
                    // Construire l'URL à partir du publicId
                    const publicId = user.avatar.publicId;
                    if (publicId.startsWith('http')) {
                        user.avatar.url = publicId;
                    } else {
                        user.avatar.url = `${BASE_URL}/uploads/avatars/${publicId}`;
                    }
                    needsFix = true;
                }
            }
            // Si l'avatar est une chaîne
            else if (typeof user.avatar === 'string') {
                // Transformer en objet
                const url = user.avatar;
                const publicId = path.basename(url);
                user.avatar = {
                    url: url.startsWith('http') ? url : `${BASE_URL}${url}`,
                    publicId: publicId
                };
                needsFix = true;
            }

            if (needsFix) {
                await user.save();
                fixed++;
                console.log(`   ✅ ${user.email}: avatar corrigé`);
            }
        }

        console.log(`\n✅ ${fixed} avatars corrigés`);

        // ✅ 2. Vérifier le résultat
        const updatedUsers = await User.find({
            avatar: { $exists: true, $ne: null }
        }, { email: 1, avatar: 1 });

        console.log('\n📊 Avatars après correction:');
        updatedUsers.forEach(u => {
            const avatarStr = u.avatar?.url || u.avatar || 'N/A';
            console.log(`   - ${u.email}: ${avatarStr.substring(0, 60)}...`);
        });

        await mongoose.disconnect();
        console.log('\n✅ Terminé');
    } catch (error) {
        console.error('❌ Erreur:', error);
        await mongoose.disconnect();
        process.exit(1);
    }
};

fixAvatars();