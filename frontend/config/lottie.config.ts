// src/config/lottie.config.ts
export const LOTTIE_CONFIG = {
  // URLs des animations
  urls: {
    login: 'https://assets7.lottiefiles.com/packages/lf20_ka5k6z8i.json',
    signup: 'https://assets7.lottiefiles.com/packages/lf20_p1qiqw3w.json',
    success: 'https://assets2.lottiefiles.com/packages/lf20_1q5t1u5q.json',
    loading: 'https://assets1.lottiefiles.com/packages/lf20_hgg1jz5s.json',
    email: 'https://assets4.lottiefiles.com/packages/lf20_jkgzvjys.json',
    security: 'https://assets8.lottiefiles.com/packages/lf20_qm8eqtye.json',
    celebration: 'https://assets10.lottiefiles.com/packages/lf20_1hpvcyuh.json',
  },
  
  // Configuration par défaut
  defaults: {
    autoplay: true,
    loop: true,
    speed: 1,
    width: '100%',
    height: '100%',
  },
  
  // Paramètres spécifiques par type
  settings: {
    login: { speed: 0.7, loop: true },
    signup: { speed: 0.8, loop: true },
    success: { speed: 0.6, loop: false },
    loading: { speed: 1.2, loop: true },
    email: { speed: 0.7, loop: true },
    security: { speed: 0.5, loop: true },
    celebration: { speed: 0.8, loop: false },
  }
} as const;