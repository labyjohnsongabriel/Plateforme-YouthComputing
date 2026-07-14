import nodemailer from 'nodemailer';

// Configuration du transporteur email
const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === 'true' || false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

// Vérifier la connexion au démarrage
transporter.verify((error, success) => {
    if (error) {
        console.error('Email service error:', error);
    } else {
        console.log('Email service is ready to send messages');
    }
});

/**
 * Envoyer un email générique
 */
export const sendEmail = async (to, subject, template, data = {}) => {
    try {
        let html = '';
        
        // Template pour les réponses aux messages de contact
        if (template === 'replyNotification') {
            html = `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #F13544;">Réponse à votre message</h2>
                    <p>Bonjour ${data.name || 'Cher utilisateur'},</p>
                    <p>Nous faisons suite à votre message concernant :</p>
                    
                    <div style="background-color: #f5f5f5; padding: 15px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="margin-top: 0;">Votre message :</h3>
                        <p>${data.originalMessage || ''}</p>
                    </div>
                    
                    <div style="background-color: #e8f5e9; padding: 15px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="margin-top: 0; color: #2e7d32;">Notre réponse :</h3>
                        <p>${data.reply || ''}</p>
                    </div>
                    
                    <p>Cordialement,<br>L'équipe Youth Computing</p>
                    <hr />
                    <p style="font-size: 12px; color: #666;">Cet email est une réponse automatique. Merci de ne pas y répondre directement.</p>
                </div>
            `;
        } 
        // Template pour les emails personnalisés
        else if (template === 'custom') {
            html = `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #F13544;">Youth Computing</h2>
                    <p>Bonjour ${data.name || 'Cher utilisateur'},</p>
                    <div style="background-color: #f5f5f5; padding: 15px; border-radius: 8px; margin: 20px 0; white-space: pre-wrap;">
                        ${data.message || data}
                    </div>
                    <p>Cordialement,<br>L'équipe Youth Computing</p>
                </div>
            `;
        }
        // Template pour les emails en masse
        else if (template === 'bulk') {
            html = `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #F13544;">Youth Computing</h2>
                    <p>Bonjour ${data.name || 'Cher utilisateur'},</p>
                    <div style="background-color: #f5f5f5; padding: 15px; border-radius: 8px; margin: 20px 0; white-space: pre-wrap;">
                        ${data.message}
                    </div>
                    <p>Numéro d'inscription: <strong>${data.registrationNumber || 'N/A'}</strong></p>
                    <p>Cordialement,<br>L'équipe Youth Computing</p>
                </div>
            `;
        }
        else {
            html = `<p>${data.message || data}</p>`;
        }
        
        const mailOptions = {
            from: `"Youth Computing" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
            to: to,
            subject: subject,
            html: html,
        };
        
        const info = await transporter.sendMail(mailOptions);
        console.log(`Email sent to ${to}: ${info.messageId}`);
        return true;
    } catch (error) {
        console.error('Error sending email:', error);
        return false;
    }
};

/**
 * Envoyer un email de confirmation d'inscription
 */
export const sendRegistrationConfirmation = async (registration, session) => {
    try {
        const formationTitle = session?.formation?.title || session?.title || 'la formation';
        const startDate = session?.startDate ? new Date(session.startDate).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        }) : 'Date à confirmer';
        
        const mailOptions = {
            from: `"Youth Computing" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
            to: registration.userEmail,
            subject: `Confirmation d'inscription - ${formationTitle}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #F13544;">Confirmation d'inscription</h2>
                    <p>Bonjour ${registration.userName},</p>
                    <p>Nous vous confirmons votre inscription à la formation <strong>${formationTitle}</strong>.</p>
                    
                    <div style="background-color: #f5f5f5; padding: 15px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="margin-top: 0;">Détails de la session :</h3>
                        <p><strong>Date :</strong> ${startDate}</p>
                        <p><strong>Numéro d'inscription :</strong> ${registration.registrationNumber}</p>
                        ${session?.location ? `<p><strong>Lieu :</strong> ${typeof session.location === 'string' ? session.location : session.location.address || 'À confirmer'}</p>` : ''}
                    </div>
                    
                    <p>Nous vous recontacterons prochainement avec plus d'informations.</p>
                    <p>Cordialement,<br>L'équipe Youth Computing</p>
                </div>
            `,
        };
        
        await transporter.sendMail(mailOptions);
        console.log(`Confirmation email sent to ${registration.userEmail}`);
        return true;
    } catch (error) {
        console.error('Error sending confirmation email:', error);
        return false;
    }
};

/**
 * Envoyer un rappel d'inscription
 */
export const sendRegistrationReminder = async (registration, session) => {
    try {
        const formationTitle = session?.formation?.title || session?.title || 'la formation';
        const startDate = session?.startDate ? new Date(session.startDate).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        }) : 'Date à confirmer';
        
        const mailOptions = {
            from: `"Youth Computing" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
            to: registration.userEmail,
            subject: `Rappel : ${formationTitle} commence bientôt`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #F13544;">Rappel de formation</h2>
                    <p>Bonjour ${registration.userName},</p>
                    <p>Nous vous rappelons que la formation <strong>${formationTitle}</strong> commence le <strong>${startDate}</strong>.</p>
                    
                    <div style="background-color: #f5f5f5; padding: 15px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="margin-top: 0;">Informations pratiques :</h3>
                        <p><strong>Date :</strong> ${startDate}</p>
                        ${session?.location ? `<p><strong>Lieu :</strong> ${typeof session.location === 'string' ? session.location : session.location.address || 'À confirmer'}</p>` : ''}
                        ${session?.mode === 'en_ligne' && session?.onlineLink ? 
                            `<p><strong>Lien de connexion :</strong> <a href="${session.onlineLink}">${session.onlineLink}</a></p>` : ''}
                    </div>
                    
                    <p>Si vous avez des questions, n'hésitez pas à nous contacter.</p>
                    <p>Cordialement,<br>L'équipe Youth Computing</p>
                </div>
            `,
        };
        
        await transporter.sendMail(mailOptions);
        console.log(`Reminder email sent to ${registration.userEmail}`);
        return true;
    } catch (error) {
        console.error('Error sending reminder email:', error);
        return false;
    }
};

/**
 * Envoyer un email de contact (notification admin)
 */
export const sendContactEmail = async (contactData) => {
    try {
        const mailOptions = {
            from: `"Formulaire de contact" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
            to: process.env.CONTACT_EMAIL || process.env.EMAIL_USER,
            subject: `Nouveau message de contact : ${contactData.subject}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #F13544;">Nouveau message de contact</h2>
                    
                    <div style="background-color: #f5f5f5; padding: 15px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="margin-top: 0;">Informations :</h3>
                        <p><strong>Nom :</strong> ${contactData.name}</p>
                        <p><strong>Email :</strong> ${contactData.email}</p>
                        <p><strong>Téléphone :</strong> ${contactData.phone || 'Non renseigné'}</p>
                        <p><strong>Sujet :</strong> ${contactData.subject}</p>
                        <p><strong>Catégorie :</strong> ${contactData.category || 'général'}</p>
                    </div>
                    
                    <div style="background-color: #f5f5f5; padding: 15px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="margin-top: 0;">Message :</h3>
                        <p style="white-space: pre-wrap;">${contactData.message}</p>
                    </div>
                    
                    <p><a href="${process.env.ADMIN_URL || 'http://localhost:3000'}/admin/messages/${contactData.messageId}" style="background-color: #F13544; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Voir dans l'admin</a></p>
                </div>
            `,
        };
        
        await transporter.sendMail(mailOptions);
        console.log(`Contact email sent from ${contactData.email}`);
        return true;
    } catch (error) {
        console.error('Error sending contact email:', error);
        return false;
    }
};

/**
 * Envoyer un email de confirmation de paiement
 */
export const sendPaymentConfirmationEmail = async ({ to, name, registrationNumber, amount, paymentMethod, paymentReference, formationTitle }) => {
    try {
        const mailOptions = {
            from: `"Youth Computing" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
            to: to,
            subject: `Confirmation de paiement - ${formationTitle}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #F13544;">Confirmation de paiement</h2>
                    <p>Bonjour ${name},</p>
                    <p>Nous vous confirmons la réception de votre paiement pour la formation <strong>${formationTitle}</strong>.</p>
                    
                    <div style="background-color: #f5f5f5; padding: 15px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="margin-top: 0;">Détails du paiement :</h3>
                        <p><strong>Montant :</strong> ${amount?.toLocaleString()} Ar</p>
                        <p><strong>Mode de paiement :</strong> ${getPaymentMethodLabel(paymentMethod)}</p>
                        ${paymentReference ? `<p><strong>Référence :</strong> ${paymentReference}</p>` : ''}
                        <p><strong>Date :</strong> ${new Date().toLocaleDateString('fr-FR')}</p>
                        <p><strong>Numéro d'inscription :</strong> ${registrationNumber}</p>
                    </div>
                    
                    <p>Votre inscription est maintenant validée. Vous recevrez prochainement plus d'informations sur le déroulement de la formation.</p>
                    <p>Cordialement,<br>L'équipe Youth Computing</p>
                </div>
            `,
        };
        
        await transporter.sendMail(mailOptions);
        console.log(`Payment confirmation email sent to ${to}`);
        return true;
    } catch (error) {
        console.error('Error sending payment confirmation email:', error);
        return false;
    }
};

/**
 * Helper pour obtenir le libellé du mode de paiement
 */
const getPaymentMethodLabel = (method) => {
    const methods = {
        'orange_money': 'Orange Money',
        'mvola': 'MVola',
        'mobile_money': 'Mobile Money',
        'bank_transfer': 'Virement bancaire',
        'card': 'Carte bancaire',
        'cash': 'Espèces'
    };
    return methods[method] || method || 'Non spécifié';
};

/**
 * Envoyer un email de bienvenue
 */
export const sendWelcomeEmail = async (user) => {
    try {
        const mailOptions = {
            from: `"Youth Computing" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
            to: user.email,
            subject: 'Bienvenue sur Youth Computing Platform',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #F13544;">Bienvenue ${user.firstName || user.name || 'Cher utilisateur'} !</h2>
                    <p>Nous sommes ravis de vous accueillir sur la plateforme Youth Computing.</p>
                    
                    <div style="background-color: #f5f5f5; padding: 15px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="margin-top: 0;">Pour commencer :</h3>
                        <ul>
                            <li>📚 Explorez nos formations</li>
                            <li>💻 Consultez les projets en cours</li>
                            <li>👥 Rejoignez la communauté</li>
                        </ul>
                    </div>
                    
                    <p>N'hésitez pas à nous contacter si vous avez des questions.</p>
                    <p>Cordialement,<br>L'équipe Youth Computing</p>
                </div>
            `,
        };
        
        await transporter.sendMail(mailOptions);
        console.log(`Welcome email sent to ${user.email}`);
        return true;
    } catch (error) {
        console.error('Error sending welcome email:', error);
        return false;
    }
};

/**
 * Envoyer un email de réinitialisation de mot de passe
 */
export const sendPasswordResetEmail = async (user, resetToken) => {
    try {
        const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
        
        const mailOptions = {
            from: `"Youth Computing" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
            to: user.email,
            subject: 'Réinitialisation de votre mot de passe',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #F13544;">Réinitialisation du mot de passe</h2>
                    <p>Bonjour ${user.firstName || user.name || 'Cher utilisateur'},</p>
                    <p>Vous avez demandé la réinitialisation de votre mot de passe.</p>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${resetUrl}" style="background-color: #F13544; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                            Réinitialiser mon mot de passe
                        </a>
                    </div>
                    
                    <p>Ce lien expirera dans 1 heure.</p>
                    <p>Si vous n'êtes pas à l'origine de cette demande, ignorez cet email.</p>
                    <p>Cordialement,<br>L'équipe Youth Computing</p>
                </div>
            `,
        };
        
        await transporter.sendMail(mailOptions);
        console.log(`Password reset email sent to ${user.email}`);
        return true;
    } catch (error) {
        console.error('Error sending password reset email:', error);
        return false;
    }
};

/**
 * Envoyer un SMS (simulation - à remplacer par votre API SMS réelle)
 */
export const sendSms = async ({ to, message, sender = 'YouthComp' }) => {
    try {
        // Validation du numéro de téléphone
        if (!to || !message) {
            console.error('SMS: Numéro ou message manquant');
            return false;
        }

        // Nettoyer le numéro de téléphone
        let cleanPhone = to.replace(/\s/g, '');
        if (!cleanPhone.startsWith('+')) {
            if (cleanPhone.startsWith('0')) {
                cleanPhone = '+261' + cleanPhone.substring(1);
            } else if (cleanPhone.length === 9) {
                cleanPhone = '+261' + cleanPhone;
            }
        }

        // TODO: Implémenter avec votre fournisseur SMS (Orange API, Twilio, etc.)
        // Exemple avec Twilio (décommentez si vous utilisez Twilio):
        /*
        const client = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
        await client.messages.create({
            body: message,
            to: cleanPhone,
            from: process.env.TWILIO_PHONE_NUMBER
        });
        */
        
        // Simulation pour le développement
        console.log(`📱 SMS envoyé à ${cleanPhone} de la part de ${sender}: ${message}`);
        
        return true;
    } catch (error) {
        console.error('Error sending SMS:', error);
        return false;
    }
};

// Exporter un objet par défaut avec toutes les fonctions
export default {
    sendEmail,
    sendRegistrationConfirmation,
    sendRegistrationReminder,
    sendContactEmail,
    sendPaymentConfirmationEmail,
    sendWelcomeEmail,
    sendPasswordResetEmail,
    sendSms
};