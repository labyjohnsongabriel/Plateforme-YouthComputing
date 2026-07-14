// check-env.js
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// ✅ Obtenir __dirname en ES Module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ Charger .env depuis le dossier parent (backend-express)
dotenv.config({ path: path.join(__dirname, '..', '.env') });

console.log('🔍 VÉRIFICATION DE L\'ENVIRONNEMENT');
console.log('=====================================');
console.log('📌 MONGODB_URI:', process.env.MONGODB_URI || '❌ NON DÉFINI');
console.log('📌 PORT:', process.env.PORT || '❌ NON DÉFINI');
console.log('📌 NODE_ENV:', process.env.NODE_ENV || '❌ NON DÉFINI');
console.log('📌 FICHIER .env chargé depuis:', path.join(__dirname, '..', '.env'));
console.log('=====================================');

if (!process.env.MONGODB_URI) {
  console.error('❌ MONGODB_URI non défini dans .env');
  console.log('\n💡 Vérifiez que le fichier .env existe à la racine du backend');
  console.log('📁 Chemin attendu:', path.join(__dirname, '..', '.env'));
  process.exit(1);
}

console.log('\n🔍 TEST DE CONNEXION MONGODB...');

mongoose.connect(process.env.MONGODB_URI, {
  serverSelectionTimeoutMS: 5000,
  connectTimeoutMS: 5000,
})
.then(() => {
  console.log('✅ MongoDB CONNECTÉ !');
  console.log('📊 Base:', mongoose.connection.name);
  console.log('🖥️ Host:', mongoose.connection.host);
  console.log('🔢 Port:', mongoose.connection.port);
  
  // Lister les collections
  return mongoose.connection.db.listCollections().toArray();
})
.then(collections => {
  console.log('\n📁 Collections disponibles:', collections.map(c => c.name).join(', ') || 'Aucune collection');
  return mongoose.connection.close();
})
.catch(error => {
  console.error('❌ ERREUR DE CONNEXION:', error.message);
  console.log('\n💡 SOLUTIONS:');
  console.log('1. Installez MongoDB: https://www.mongodb.com/try/download/community');
  console.log('2. Démarrez MongoDB:');
  console.log('   - Windows: net start MongoDB');
  console.log('   - macOS: brew services start mongodb-community');
  console.log('   - Linux: sudo systemctl start mongod');
  console.log('3. Vérifiez que le port 27017 est libre');
  console.log('4. Vérifiez que votre .env contient MONGODB_URI');
  process.exit(1);
});