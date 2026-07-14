// check-backend.js
import http from 'http';

console.log('🔍 Vérification du backend...\n');

const checkServer = () => {
  return new Promise((resolve) => {
    console.log('📡 Tentative de connexion à http://localhost:5000/health...');
    
    const req = http.get('http://localhost:5000/health', (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        console.log(`✅ Statut: ${res.statusCode}`);
        console.log(`📋 Réponse: ${data}`);
        resolve(true);
      });
    });

    req.on('error', (err) => {
      console.log(`❌ Erreur: ${err.message}`);
      resolve(false);
    });

    req.setTimeout(3000, () => {
      console.log('❌ Timeout - Le serveur ne répond pas');
      req.destroy();
      resolve(false);
    });
  });
};

const result = await checkServer();

if (!result) {
  console.log('\n💡 SOLUTIONS POSSIBLES:');
  console.log('1. Démarrez le backend: npm run dev');
  console.log('2. Vérifiez que le port 5000 est libre');
  console.log('3. Vérifiez le fichier .env');
  console.log('4. Vérifiez que MongoDB est démarré');
  console.log('5. Vérifiez les logs du backend pour des erreurs');
}