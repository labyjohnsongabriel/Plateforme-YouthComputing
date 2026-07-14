// src/services/http/api.ts
import axios from 'axios';

// ✅ Configuration dynamique de l'URL
const getApiUrl = () => {
    // ✅ En développement, utiliser le backend sur le port 5002
    if (process.env.NODE_ENV === 'development') {
        // 🔴 CORRECTION : Utiliser le port 5002 au lieu de /api/v1
        return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5002/api/v1';
    }
    return process.env.NEXT_PUBLIC_API_URL || '/api/v1';
};

const API_URL = getApiUrl();
console.log(`🔗 API URL configurée: ${API_URL}`);

// ✅ Création de l'instance Axios
export const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
    timeout: 30000,
    withCredentials: false,
});

// ─── INTERCEPTEUR REQUÊTE ─────────────────────────────────────────────────

api.interceptors.request.use(
    (config) => {
        if (typeof window !== 'undefined') {
            const token = localStorage.getItem('accessToken');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }
        
        console.log(`📤 ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
        return config;
    },
    (error) => {
        console.error('❌ Request interceptor error:', error);
        return Promise.reject(error);
    }
);

// ─── INTERCEPTEUR RÉPONSE ──────────────────────────────────────────────────

api.interceptors.response.use(
    (response) => {
        console.log(`✅ ${response.config.method?.toUpperCase()} ${response.config.url} - ${response.status}`);
        return response;
    },
    async (error) => {
        const originalRequest = error.config;

        // ✅ Gestion des erreurs réseau
        if (!error.response || error.code === 'ECONNABORTED' || error.code === 'ERR_CANCELED' || error.code === 'ERR_NETWORK') {
            console.warn('⚠️ Erreur de connexion au backend:', {
                message: error.message,
                code: error.code,
                url: originalRequest?.url,
                baseURL: originalRequest?.baseURL,
            });
            
            return Promise.reject(error);
        }

        const status = error.response?.status;
        const message = error.response?.data?.message || error.message;

        // ✅ Gestion des erreurs 401
        if (status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;
            
            try {
                const refreshToken = localStorage.getItem('refreshToken');
                if (!refreshToken) {
                    throw new Error('No refresh token');
                }

                console.log('🔄 Tentative de refresh token...');
                
                const response = await axios.post(`${API_URL}/auth/refresh`, {
                    refreshToken,
                });

                const { accessToken, refreshToken: newRefreshToken } = response.data.data || response.data;
                
                if (accessToken) {
                    localStorage.setItem('accessToken', accessToken);
                    if (newRefreshToken) {
                        localStorage.setItem('refreshToken', newRefreshToken);
                    }
                    
                    originalRequest.headers.Authorization = `Bearer ${accessToken}`;
                    console.log('✅ Token rafraîchi avec succès');
                    return api(originalRequest);
                } else {
                    throw new Error('Invalid refresh response');
                }
            } catch (refreshError) {
                console.error('❌ Erreur refresh token:', refreshError);
                
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                localStorage.removeItem('user');
                
                if (typeof window !== 'undefined') {
                    setTimeout(() => {
                        window.location.href = '/auth/login';
                    }, 1500);
                }
                return Promise.reject(refreshError);
            }
        }

        console.error(`❌ Erreur ${status}:`, message);
        return Promise.reject(error);
    }
);

export default api;