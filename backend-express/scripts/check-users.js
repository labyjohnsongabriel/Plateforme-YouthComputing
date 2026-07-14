// scripts/check-users.js
import mongoose from 'mongoose';
import User from '../src/api/v1/models/User.model.js';
import config from '../src/config/index.js';
import logger from '../src/api/v1/utils/logger.js';

const checkUsers = async () => {
  try {
    await mongoose.connect(config.database.uri);
    logger.info('✅ Connecté à MongoDB');

    // Vérifier tous les utilisateurs
    const users = await User.find({}, { 
      email: 1, 
      isActive: 1, 
      status: 1, 
      onlineStatus: 1,
      role: 1,
      stats: 1
    });

    logger.info(`\n📊 Total: ${users.length} utilisateurs\n`);

    const activeUsers = users.filter(u => u.isActive === true);
    const inactiveUsers = users.filter(u => u.isActive === false);
    const blockedUsers = users.filter(u => u.status === 'blocked');

    logger.info(`🟢 Actifs: ${activeUsers.length}`);
    logger.info(`🔴 Inactifs: ${inactiveUsers.length}`);
    logger.info(`⛔ Bloqués: ${blockedUsers.length}`);

    // Vérifier les incohérences
    const inconsistent = users.filter(u => 
      (u.isActive && u.status !== 'active') || 
      (!u.isActive && u.status === 'active')
    );

    if (inconsistent.length > 0) {
      logger.warn(`\n⚠️ ${inconsistent.length} utilisateurs incohérents:`);
      inconsistent.forEach(u => {
        logger.warn(`  - ${u.email}: isActive=${u.isActive}, status=${u.status}`);
      });
    } else {
      logger.info('\n✅ Tous les utilisateurs sont cohérents');
    }

    await mongoose.disconnect();
    logger.info('✅ Vérification terminée');
  } catch (error) {
    logger.error('❌ Erreur:', error);
    process.exit(1);
  }
};

checkUsers();