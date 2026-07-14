// src/api/v1/utils/emailService.js

/**
 * Service d'envoi d'emails - Version simplifiée sans dépendances
 */

export const sendRegistrationConfirmation = async (registration, sessionData) => {
    console.log('==========================================');
    console.log('📧 [EMAIL] Confirmation d\'inscription');
    console.log('==========================================');
    console.log(`À: ${registration?.userEmail}`);
    console.log(`Nom: ${registration?.userName}`);
    console.log(`Numéro inscription: ${registration?.registrationNumber}`);
    if (sessionData?.startDate) {
        console.log(`Date de début: ${new Date(sessionData.startDate).toLocaleDateString('fr-FR')}`);
    }
    console.log('==========================================\n');
    return true;
};

export const sendRegistrationReminder = async (registration, sessionData) => {
    console.log('==========================================');
    console.log('📧 [EMAIL] Rappel de formation');
    console.log('==========================================');
    console.log(`À: ${registration?.userEmail}`);
    console.log(`Nom: ${registration?.userName}`);
    if (sessionData?.startDate) {
        console.log(`Rappel: Formation le ${new Date(sessionData.startDate).toLocaleDateString('fr-FR')}`);
    }
    console.log('==========================================\n');
    return true;
};

export const sendContactEmail = async (contactData) => {
    console.log('==========================================');
    console.log('📧 [EMAIL] Nouveau message de contact');
    console.log('==========================================');
    console.log(`De: ${contactData?.email}`);
    console.log(`Nom: ${contactData?.name}`);
    console.log(`Téléphone: ${contactData?.phone || 'Non renseigné'}`);
    console.log(`Sujet: ${contactData?.subject}`);
    console.log(`Message: ${contactData?.message}`);
    console.log('==========================================\n');
    return true;
};

export const sendWelcomeEmail = async (user) => {
    console.log('==========================================');
    console.log('📧 [EMAIL] Email de bienvenue');
    console.log('==========================================');
    console.log(`À: ${user?.email}`);
    console.log(`Message: Bienvenue ${user?.firstName} sur Youth Computing Platform !`);
    console.log('==========================================\n');
    return true;
};

export const sendPasswordResetEmail = async (user, resetToken) => {
    console.log('==========================================');
    console.log('📧 [EMAIL] Réinitialisation de mot de passe');
    console.log('==========================================');
    console.log(`À: ${user?.email}`);
    console.log(`Token: ${resetToken}`);
    console.log('==========================================\n');
    return true;
};

export default {
    sendRegistrationConfirmation,
    sendRegistrationReminder,
    sendContactEmail,
    sendWelcomeEmail,
    sendPasswordResetEmail
};