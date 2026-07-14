import axios from 'axios';
import twilio from 'twilio';

// Configuration du provider SMS
const SMS_PROVIDER = process.env.SMS_PROVIDER || 'twilio';

// Initialisation des clients
let twilioClient = null;
if (SMS_PROVIDER === 'twilio' && process.env.TWILIO_ACCOUNT_SID) {
    twilioClient = twilio(
        process.env.TWILIO_ACCOUNT_SID,
        process.env.TWILIO_AUTH_TOKEN
    );
}

/**
 * Nettoyer et formater un numéro de téléphone
 */
const formatPhoneNumber = (phone) => {
    if (!phone) return null;
    
    // Supprimer les espaces et caractères spéciaux
    let cleaned = phone.replace(/\s+/g, '').replace(/[()\-]/g, '');
    
    // Format pour Madagascar
    if (cleaned.startsWith('0')) {
        cleaned = '+261' + cleaned.substring(1);
    } else if (!cleaned.startsWith('+')) {
        cleaned = '+261' + cleaned;
    }
    
    return cleaned;
};

/**
 * Envoyer un SMS via Twilio
 */
const sendViaTwilio = async (to, message, from = null) => {
    try {
        const result = await twilioClient.messages.create({
            body: message,
            to: to,
            from: from || process.env.TWILIO_PHONE_NUMBER,
        });
        console.log(`SMS Twilio envoyé à ${to}: ${result.sid}`);
        return { success: true, messageId: result.sid };
    } catch (error) {
        console.error('Twilio SMS error:', error);
        return { success: false, error: error.message };
    }
};

/**
 * Envoyer un SMS via Orange API (Madagascar)
 */
const sendViaOrange = async (to, message) => {
    try {
        // Obtenir le token d'accès Orange
        const authResponse = await axios.post(
            `${process.env.ORANGE_API_URL}/oauth/token`,
            new URLSearchParams({
                grant_type: 'client_credentials',
                client_id: process.env.ORANGE_CLIENT_ID,
                client_secret: process.env.ORANGE_CLIENT_SECRET,
            }),
            {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            }
        );
        
        const accessToken = authResponse.data.access_token;
        
        // Envoyer le SMS
        const smsResponse = await axios.post(
            `${process.env.ORANGE_API_URL}/sms`,
            {
                outboundSMSMessageRequest: {
                    address: `tel:${to}`,
                    senderAddress: `tel:${process.env.ORANGE_SENDER_NAME}`,
                    outboundSMSTextMessage: {
                        message: message,
                    },
                },
            },
            {
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
            }
        );
        
        console.log(`SMS Orange envoyé à ${to}:`, smsResponse.data);
        return { success: true, messageId: smsResponse.data.resourceReference };
    } catch (error) {
        console.error('Orange SMS error:', error.response?.data || error.message);
        return { success: false, error: error.message };
    }
};

/**
 * Envoyer un SMS via Africa's Talking
 */
const sendViaAfricasTalking = async (to, message) => {
    try {
        const response = await axios.post(
            'https://api.africastalking.com/version1/messaging',
            new URLSearchParams({
                username: process.env.AFRICASTALKING_USERNAME,
                to: to,
                message: message,
                from: process.env.AFRICASTALKING_SENDER,
            }),
            {
                headers: {
                    'apiKey': process.env.AFRICASTALKING_API_KEY,
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            }
        );
        
        console.log(`SMS Africa's Talking envoyé à ${to}:`, response.data);
        return { success: true, messageId: response.data.SMSMessageData.Recipients[0].messageId };
    } catch (error) {
        console.error("Africa's Talking SMS error:", error.response?.data || error.message);
        return { success: false, error: error.message };
    }
};

/**
 * Envoyer un SMS via Vonage (ex-Nexmo)
 */
const sendViaVonage = async (to, message) => {
    try {
        const response = await axios.post(
            'https://rest.nexmo.com/sms/json',
            new URLSearchParams({
                api_key: process.env.VONAGE_API_KEY,
                api_secret: process.env.VONAGE_API_SECRET,
                to: to,
                from: process.env.VONAGE_FROM,
                text: message,
            }),
            {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            }
        );
        
        console.log(`SMS Vonage envoyé à ${to}:`, response.data);
        return { success: true, messageId: response.data.messages[0]?.message_id };
    } catch (error) {
        console.error('Vonage SMS error:', error.response?.data || error.message);
        return { success: false, error: error.message };
    }
};

/**
 * Envoyer un SMS (fonction principale)
 */
export const sendSms = async (to, message, options = {}) => {
    const formattedNumber = formatPhoneNumber(to);
    
    if (!formattedNumber) {
        console.error('Numéro de téléphone invalide:', to);
        return { success: false, error: 'Numéro invalide' };
    }
    
    if (!message || message.trim().length === 0) {
        console.error('Message SMS vide');
        return { success: false, error: 'Message vide' };
    }
    
    // Limiter la longueur du message (160 caractères pour GSM)
    const truncatedMessage = message.length > 160 ? message.substring(0, 157) + '...' : message;
    
    console.log(`Envoi SMS à ${formattedNumber}: ${truncatedMessage}`);
    
    switch (SMS_PROVIDER) {
        case 'twilio':
            return await sendViaTwilio(formattedNumber, truncatedMessage, options.from);
        case 'orange':
            return await sendViaOrange(formattedNumber, truncatedMessage);
        case 'africastalking':
            return await sendViaAfricasTalking(formattedNumber, truncatedMessage);
        case 'vonage':
            return await sendViaVonage(formattedNumber, truncatedMessage);
        default:
            // Mode simulation pour développement
            console.log(`[SIMULATION] SMS envoyé à ${formattedNumber}: ${truncatedMessage}`);
            return { success: true, messageId: `sim_${Date.now()}` };
    }
};

/**
 * Envoyer un SMS de rappel de formation
 */
export const sendTrainingReminderSms = async (registration, session) => {
    const startDate = new Date(session.startDate).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    const message = `Rappel: Formation "${session.formation?.title || session.title}" commence le ${startDate}. Lieu: ${session.location || 'En ligne'}. Youth Computing.`;
    
    return await sendSms(registration.userPhone, message);
};

/**
 * Envoyer un SMS de confirmation d'inscription
 */
export const sendRegistrationConfirmationSms = async (registration, session) => {
    const message = `Inscription confirmée pour "${session.formation?.title || session.title}". N° ${registration.registrationNumber}. Youth Computing.`;
    
    return await sendSms(registration.userPhone, message);
};

/**
 * Envoyer un SMS de confirmation de paiement
 */
export const sendPaymentConfirmationSms = async (registration) => {
    const message = `Paiement confirmé: ${registration.paymentAmount?.toLocaleString()} Ar pour la formation "${registration.formation?.title}". Youth Computing.`;
    
    return await sendSms(registration.userPhone, message);
};

export default {
    sendSms,
    sendTrainingReminderSms,
    sendRegistrationConfirmationSms,
    sendPaymentConfirmationSms,
};