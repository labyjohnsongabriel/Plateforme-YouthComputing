import twilio from 'twilio';
import axios from 'axios';

const VOICE_PROVIDER = process.env.VOICE_PROVIDER || 'twilio';

let twilioClient = null;
if (VOICE_PROVIDER === 'twilio' && process.env.TWILIO_ACCOUNT_SID) {
    twilioClient = twilio(
        process.env.TWILIO_ACCOUNT_SID,
        process.env.TWILIO_AUTH_TOKEN
    );
}

/**
 * Formater le numéro de téléphone
 */
const formatPhoneNumber = (phone) => {
    if (!phone) return null;
    let cleaned = phone.replace(/\s+/g, '').replace(/[()\-]/g, '');
    if (cleaned.startsWith('0')) {
        cleaned = '+261' + cleaned.substring(1);
    } else if (!cleaned.startsWith('+')) {
        cleaned = '+261' + cleaned;
    }
    return cleaned;
};

/**
 * Passer un appel via Twilio
 */
const makeCallViaTwilio = async (to, message, from = null) => {
    try {
        // Créer un TwiML pour le message vocal
        const twiml = new twilio.twiml.VoiceResponse();
        twiml.say(
            { voice: 'alice', language: 'fr-FR' },
            message
        );
        twiml.hangup();
        
        const call = await twilioClient.calls.create({
            twiml: twiml.toString(),
            to: to,
            from: from || process.env.TWILIO_VOICE_PHONE_NUMBER,
        });
        
        console.log(`Appel Twilio vers ${to}: ${call.sid}`);
        return { success: true, callId: call.sid, status: call.status };
    } catch (error) {
        console.error('Twilio call error:', error);
        return { success: false, error: error.message };
    }
};

/**
 * Passer un appel via Vonage
 */
const makeCallViaVonage = async (to, message) => {
    try {
        const response = await axios.post(
            'https://api.nexmo.com/v1/calls',
            {
                to: [{ type: 'phone', number: to }],
                from: { type: 'phone', number: process.env.VONAGE_VOICE_PHONE_NUMBER },
                answer_url: [`${process.env.APP_URL}/api/v1/voice/twiml`],
                event_url: [`${process.env.APP_URL}/api/v1/voice/events`],
            },
            {
                auth: {
                    username: process.env.VONAGE_API_KEY,
                    password: process.env.VONAGE_API_SECRET,
                },
                headers: { 'Content-Type': 'application/json' },
            }
        );
        
        console.log(`Appel Vonage vers ${to}:`, response.data);
        return { success: true, callId: response.data.uuid };
    } catch (error) {
        console.error('Vonage call error:', error.response?.data || error.message);
        return { success: false, error: error.message };
    }
};

/**
 * Passer un appel (fonction principale)
 */
export const makeCall = async (to, message, options = {}) => {
    const formattedNumber = formatPhoneNumber(to);
    
    if (!formattedNumber) {
        console.error('Numéro de téléphone invalide:', to);
        return { success: false, error: 'Numéro invalide' };
    }
    
    if (!message) {
        console.error('Message vocal vide');
        return { success: false, error: 'Message vide' };
    }
    
    console.log(`Appel vers ${formattedNumber}: ${message}`);
    
    switch (VOICE_PROVIDER) {
        case 'twilio':
            return await makeCallViaTwilio(formattedNumber, message, options.from);
        case 'vonage':
            return await makeCallViaVonage(formattedNumber, message);
        default:
            // Mode simulation
            console.log(`[SIMULATION] Appel vers ${formattedNumber}: ${message}`);
            return { success: true, callId: `sim_${Date.now()}` };
    }
};

/**
 * Passer un appel de rappel de formation
 */
export const makeTrainingReminderCall = async (registration, session) => {
    const startDate = new Date(session.startDate).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    const message = `Bonjour ${registration.userName}. Ceci est un rappel automatique de Youth Computing. Votre formation "${session.formation?.title || session.title}" commence le ${startDate}. Nous vous attendons. Merci.`;
    
    return await makeCall(registration.userPhone, message);
};

export default {
    makeCall,
    makeTrainingReminderCall,
};