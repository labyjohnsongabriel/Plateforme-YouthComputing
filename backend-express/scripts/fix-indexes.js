// scripts/fix-indexes.js
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/youthcomputing12';

const fixIndexes = async () => {
    try {
        console.log('🔄 Connexion à MongoDB...');
        const conn = await mongoose.connect(MONGODB_URI);
        console.log('✅ Connecté à MongoDB');

        const db = conn.connection.db;
        const collection = db.collection('users');

        // ✅ 1. Voir tous les index
        console.log('\n📊 Index existants:');
        const indexes = await collection.indexes();
        indexes.forEach(idx => {
            console.log(`   - ${idx.name}: ${JSON.stringify(idx.key)}`);
        });

        // ✅ 2. Supprimer tous les index username
        const usernameIndexes = indexes.filter(idx => 
            idx.name.includes('username') || 
            (idx.key && idx.key.username !== undefined)
        );

        console.log(`\n🗑️ Suppression de ${usernameIndexes.length} index username...`);
        for (const idx of usernameIndexes) {
            try {
                await collection.dropIndex(idx.name);
                console.log(`   ✅ ${idx.name} supprimé`);
            } catch (error) {
                console.log(`   ⚠️ Erreur suppression ${idx.name}:`, error.message);
            }
        }

        // ✅ 3. Créer un nouvel index avec partialFilterExpression
        console.log('\n📝 Création du nouvel index...');
        await collection.createIndex(
            { username: 1 },
            { 
                unique: true,
                partialFilterExpression: { 
                    username: { $type: 'string' } 
                },
                name: 'username_unique_partial'
            }
        );
        console.log('   ✅ Index username_unique_partial créé');

        // ✅ 4. Vérifier les index
        console.log('\n📊 Nouveaux index:');
        const newIndexes = await collection.indexes();
        newIndexes.forEach(idx => {
            console.log(`   - ${idx.name}: ${JSON.stringify(idx.key)}`);
        });

        await mongoose.disconnect();
        console.log('\n✅ Terminé');
    } catch (error) {
        console.error('❌ Erreur:', error);
        await mongoose.disconnect();
        process.exit(1);
    }
};

fixIndexes();