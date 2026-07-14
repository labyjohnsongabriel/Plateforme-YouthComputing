// src/services/auth.service.ts
import api from './http/api';
import { API_ENDPOINTS } from './http/endpoints';
import type {
    RegisterRequest,
    RegisterResponse,
    LoginRequest,
    LoginResponse,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    ChangePasswordRequest,
    User,
} from '@/types/auth.types';

// Configuration des URLs
const DEFAULT_API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5002/api/v1';

class AuthService {
    private apiUrl: string = DEFAULT_API_URL;
    private isBackendChecked: boolean = false;
    private backendAvailable: boolean = false;

    /**
     * ✅ Diagnostic complet du backend
     */
    async diagnoseBackend(): Promise<{ available: boolean; url: string; message: string }> {
        const urlsToTest = [
            'http://localhost:5002',
            'http://localhost:5002',
            'http://127.0.0.1:5002',
            'http://127.0.0.1:5002',
            'http://localhost:3001',
        ];

        console.log('🔍 Diagnostic du backend...');

        for (const baseUrl of urlsToTest) {
            try {
                const healthUrl = `${baseUrl}/health`;
                console.log(`📡 Test: ${healthUrl}`);
                
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 3000);
                
                const response = await fetch(healthUrl, {
                    method: 'GET',
                    headers: { 'Content-Type': 'application/json' },
                    signal: controller.signal,
                });
                
                clearTimeout(timeoutId);

                if (response.ok) {
                    const data = await response.json();
                    console.log(`✅ Backend trouvé sur: ${baseUrl}`);
                    console.log('📊 Données:', data);
                    
                    this.apiUrl = `${baseUrl}/api/v1`;
                    this.backendAvailable = true;
                    this.isBackendChecked = true;
                    
                    return {
                        available: true,
                        url: baseUrl,
                        message: `Backend trouvé sur le port ${baseUrl.split(':')[2] || '5001'}`,
                    };
                }
            } catch (error) {
                // Ignorer et continuer
            }
        }

        console.warn('⚠️ Aucun backend trouvé');
        return {
            available: false,
            url: '',
            message: 'Aucun backend trouvé sur les ports testés',
        };
    }

    /**
     * ✅ Vérification rapide du backend
     */
    async checkBackendHealth(): Promise<boolean> {
        if (this.isBackendChecked && this.backendAvailable) {
            return true;
        }

        try {
            console.log('🔄 Vérification du backend sur:', this.apiUrl);
            
            // Essayer /health
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 3000);
                
                const healthUrl = this.apiUrl.replace('/api/v1', '/health');
                const response = await fetch(healthUrl, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                    },
                    signal: controller.signal,
                });
                
                clearTimeout(timeoutId);

                if (response.ok) {
                    const data = await response.json();
                    console.log('✅ Backend en bonne santé:', data);
                    this.backendAvailable = true;
                    this.isBackendChecked = true;
                    return true;
                }
            } catch (e) {
                console.warn('⚠️ /health non disponible');
            }

            // Essayer /ping
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 2000);
                
                const pingUrl = this.apiUrl.replace('/api/v1', '/ping');
                const response = await fetch(pingUrl, {
                    method: 'GET',
                    signal: controller.signal,
                });
                
                clearTimeout(timeoutId);

                if (response.ok) {
                    console.log('✅ Backend répond au ping');
                    this.backendAvailable = true;
                    this.isBackendChecked = true;
                    return true;
                }
            } catch (e) {
                console.warn('⚠️ /ping non disponible');
            }

            this.backendAvailable = false;
            this.isBackendChecked = true;
            return false;
        } catch (error) {
            console.error('❌ Erreur de vérification:', error);
            this.backendAvailable = false;
            this.isBackendChecked = true;
            return false;
        }
    }

    /**
     * ✅ Inscription
     */
    async register(data: RegisterRequest): Promise<RegisterResponse> {
        try {
            const isHealthy = await this.checkBackendHealth();
            if (!isHealthy) {
                throw new Error('🌐 Le serveur backend est injoignable. Vérifiez qu\'il est démarré.');
            }

            const response = await api.post<RegisterResponse>(
                API_ENDPOINTS.AUTH.REGISTER,
                {
                    firstName: data.firstName,
                    lastName: data.lastName,
                    email: data.email,
                    password: data.password,
                    phone: data.phone || '',
                    city: data.city || '',
                    username: data.username || `${data.firstName.toLowerCase()}.${data.lastName.toLowerCase()}`
                        .normalize('NFD')
                        .replace(/[\u0300-\u036f]/g, '')
                        .replace(/[^a-z0-9.]/g, ''),
                },
                {
                    timeout: 30000, // ⏰ 30 secondes
                }
            );

            if (response.data.success === false) {
                throw new Error(response.data.message);
            }

            return response.data;
        } catch (error) {
            console.error('❌ Register service error:', error);
            throw this.handleError(error);
        }
    }

    /**
     * ✅ Connexion - VERSION ULTIME AVEC TIMEOUT LONG
     */
    async login(data: LoginRequest): Promise<LoginResponse> {
        const startTime = Date.now();
        console.log('🔄 Tentative de connexion pour:', data.email);

        try {
            // ✅ Vérification du backend (optionnelle, avec timeout court)
            try {
                const isHealthy = await this.checkBackendHealth();
                if (!isHealthy) {
                    console.warn('⚠️ Backend non vérifié, tentative quand même...');
                }
            } catch (healthError) {
                console.warn('⚠️ Erreur de vérification santé:', healthError);
                // Continuer quand même
            }

            // ✅ Construire l'URL
            const loginUrl = `${this.apiUrl}${API_ENDPOINTS.AUTH.LOGIN}`;
            console.log('📡 URL:', loginUrl);

            // ✅ Utiliser fetch avec un timeout LONG (60 secondes)
            const controller = new AbortController();
            const timeoutId = setTimeout(() => {
                console.warn('⏱️ Timeout de 60 secondes atteint');
                controller.abort();
            }, 60000); // ⏰ 60 secondes

            let response;
            try {
                response = await fetch(loginUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                    },
                    body: JSON.stringify({
                        email: data.email,
                        password: data.password,
                    }),
                    signal: controller.signal,
                });
            } catch (fetchError: any) {
                clearTimeout(timeoutId);
                
                // ✅ Gérer spécifiquement l'abort
                if (fetchError.name === 'AbortError') {
                    const elapsed = Date.now() - startTime;
                    console.error(`⏱️ Timeout après ${elapsed}ms`);
                    
                    // Diagnostic automatique
                    const diagnosis = await this.diagnoseBackend();
                    if (diagnosis.available) {
                        throw new Error(
                            `⏱️ La requête a expiré (${elapsed}ms). Le backend est accessible sur ${diagnosis.url} mais ne répond pas à /api/v1/auth/login.`
                        );
                    }
                    throw new Error(
                        `⏱️ La requête a expiré (${elapsed}ms). Aucun backend trouvé sur les ports testés.`
                    );
                }
                
                throw fetchError;
            }

            clearTimeout(timeoutId);

            const elapsed = Date.now() - startTime;
            console.log(`📊 Réponse reçue en ${elapsed}ms, statut: ${response.status}`);

            // ✅ Si la réponse n'est pas OK
            if (!response.ok) {
                let errorMessage = `Erreur ${response.status}`;
                try {
                    const errorData = await response.json();
                    errorMessage = errorData.message || errorData.error || errorMessage;
                } catch (e) {
                    // Ignorer
                }
                throw new Error(errorMessage);
            }

            // ✅ Parser la réponse
            let responseData;
            try {
                responseData = await response.json();
            } catch (parseError) {
                console.error('❌ Erreur de parsing JSON:', parseError);
                throw new Error('Réponse du serveur invalide');
            }

            console.log('✅ Réponse reçue:', responseData);

            // ✅ Extraire les données quel que soit le format
            let accessToken: string | undefined;
            let refreshToken: string | undefined;
            let user: User | undefined;

            if (responseData.accessToken) {
                accessToken = responseData.accessToken;
                refreshToken = responseData.refreshToken;
                user = responseData.user;
            } else if (responseData.data?.accessToken) {
                accessToken = responseData.data.accessToken;
                refreshToken = responseData.data.refreshToken;
                user = responseData.data.user;
            } else if (responseData.data?.data?.accessToken) {
                accessToken = responseData.data.data.accessToken;
                refreshToken = responseData.data.data.refreshToken;
                user = responseData.data.data.user;
            }

            // ✅ Vérifier que tout est présent
            if (!accessToken) {
                console.error('❌ Pas d\'accessToken dans la réponse:', responseData);
                throw new Error('Token d\'accès manquant');
            }

            if (!user || !user._id) {
                console.error('❌ Pas d\'utilisateur dans la réponse:', responseData);
                throw new Error('Données utilisateur manquantes');
            }

            console.log('✅ Connexion réussie pour:', user.email || user.firstName);

            // ✅ Stocker les tokens
            localStorage.setItem('accessToken', accessToken);
            if (refreshToken) {
                localStorage.setItem('refreshToken', refreshToken);
            }
            localStorage.setItem('user', JSON.stringify(user));

            return {
                success: true,
                message: responseData.message || 'Connexion réussie',
                accessToken,
                refreshToken: refreshToken || '',
                user,
            };

        } catch (error: any) {
            const elapsed = Date.now() - startTime;
            console.error(`❌ Erreur login après ${elapsed}ms:`, error);
            
            // ✅ Diagnostic automatique pour les erreurs de timeout
            if (error.message?.includes('expiré') || error.message?.includes('timeout')) {
                const diagnosis = await this.diagnoseBackend();
                if (diagnosis.available) {
                    throw new Error(
                        `⏱️ La requête a expiré (${elapsed}ms). Le backend est accessible sur ${diagnosis.url} mais ne répond pas à /api/v1/auth/login.`
                    );
                }
                throw new Error(
                    `⏱️ La requête a expiré (${elapsed}ms). Aucun backend trouvé. Vérifiez que le serveur est démarré sur le port 5001.`
                );
            }
            
            throw this.handleError(error);
        }
    }

    /**
     * ✅ Gestion des erreurs améliorée
     */
    private handleError(error: any): Error {
        console.log('🔍 Type d\'erreur:', error.constructor?.name);
        console.log('🔍 Message:', error.message);
        console.log('🔍 Code:', error.code);

        // AbortError (timeout)
        if (error instanceof DOMException && error.name === 'AbortError') {
            return new Error('⏱️ La requête a expiré. Vérifiez que le backend est démarré sur le port 5001.');
        }

        // Timeout
        if (error.message?.includes('expiré') || error.message?.includes('timeout')) {
            return new Error('⏱️ La requête a expiré. Vérifiez que le backend est démarré sur le port 5001.');
        }

        if (error.code === 'ECONNABORTED') {
            return new Error('⏱️ Le serveur ne répond pas. Vérifiez que le backend est démarré sur le port 5001.');
        }

        if (error.message?.includes('Network Error') || !error.response) {
            return new Error(`🌐 Impossible de se connecter au serveur. Vérifiez que le backend est démarré sur le port 5001.`);
        }

        if (error.response) {
            const status = error.response.status;
            const message = error.response.data?.message || error.response.data?.error || 'Erreur serveur';

            switch (status) {
                case 400: return new Error(`❌ Requête invalide: ${message}`);
                case 401: return new Error('🔒 Email ou mot de passe incorrect');
                case 403: return new Error('🚫 Accès refusé');
                case 404: return new Error('📡 Service non trouvé');
                case 422: return new Error(`📝 Données invalides: ${message}`);
                case 429: return new Error('⏳ Trop de tentatives. Veuillez patienter.');
                case 500: return new Error('💥 Erreur serveur. Veuillez réessayer plus tard.');
                default: return new Error(`⚠️ Erreur ${status}: ${message}`);
            }
        }

        return new Error(error.message || 'Une erreur inconnue est survenue');
    }

    async logout(): Promise<void> {
        const refreshToken = localStorage.getItem('refreshToken');

        const clearLocalData = () => {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('user');
        };

        if (!refreshToken) {
            clearLocalData();
            return;
        }

        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 5000);

            await fetch(`${this.apiUrl}/auth/logout`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ refreshToken }),
                signal: controller.signal,
            });

            clearTimeout(timeoutId);
        } catch (error) {
            console.warn('Logout API error (ignored):', error);
        } finally {
            clearLocalData();
        }
    }

    async getMe(): Promise<User> {
        try {
            const response = await api.get<{ success: boolean; data: { user: User } }>(
                API_ENDPOINTS.AUTH.ME,
                {
                    timeout: 15000,
                }
            );

            let user: User | undefined;
            if (response.data.data?.user) {
                user = response.data.data.user;
            } else if (response.data.user) {
                user = response.data.user as unknown as User;
            }

            if (!user) {
                throw new Error('Impossible de récupérer l\'utilisateur');
            }

            localStorage.setItem('user', JSON.stringify(user));
            return user;
        } catch (error) {
            console.error('❌ GetMe error:', error);
            throw this.handleError(error);
        }
    }

    async forgotPassword(data: ForgotPasswordRequest): Promise<{ message: string }> {
        try {
            const response = await api.post<{ success: boolean; message: string }>(
                API_ENDPOINTS.AUTH.FORGOT_PASSWORD,
                data,
                { timeout: 15000 }
            );

            if (!response.data.success) {
                throw new Error(response.data.message);
            }

            return { message: response.data.message };
        } catch (error) {
            console.error('❌ ForgotPassword error:', error);
            throw this.handleError(error);
        }
    }

    async resetPassword(token: string, data: ResetPasswordRequest): Promise<{ message: string }> {
        try {
            const response = await api.post<{ success: boolean; message: string }>(
                `${API_ENDPOINTS.AUTH.RESET_PASSWORD}/${token}`,
                data,
                { timeout: 15000 }
            );

            if (!response.data.success) {
                throw new Error(response.data.message);
            }

            return { message: response.data.message };
        } catch (error) {
            console.error('❌ ResetPassword error:', error);
            throw this.handleError(error);
        }
    }

    async changePassword(data: ChangePasswordRequest): Promise<{ message: string }> {
        try {
            const response = await api.patch<{ success: boolean; message: string }>(
                API_ENDPOINTS.AUTH.CHANGE_PASSWORD,
                data,
                { timeout: 15000 }
            );

            if (!response.data.success) {
                throw new Error(response.data.message);
            }

            return { message: response.data.message };
        } catch (error) {
            console.error('❌ ChangePassword error:', error);
            throw this.handleError(error);
        }
    }

    async verifyEmail(token: string): Promise<{ message: string }> {
        try {
            const response = await api.get<{ success: boolean; message: string }>(
                `${API_ENDPOINTS.AUTH.VERIFY_EMAIL}/${token}`,
                { timeout: 15000 }
            );

            if (!response.data.success) {
                throw new Error(response.data.message);
            }

            return { message: response.data.message };
        } catch (error) {
            console.error('❌ VerifyEmail error:', error);
            throw this.handleError(error);
        }
    }

    isAuthenticated(): boolean {
        if (typeof window === 'undefined') return false;
        return !!localStorage.getItem('accessToken');
    }

    getUser(): User | null {
        if (typeof window === 'undefined') return null;

        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                const user = JSON.parse(userStr);
                if (user && user._id) {
                    return user;
                }
            } catch {
                return null;
            }
        }
        return null;
    }

    getToken(): string | null {
        if (typeof window === 'undefined') return null;
        return localStorage.getItem('accessToken');
    }
}

export const authService = new AuthService();
export default authService;