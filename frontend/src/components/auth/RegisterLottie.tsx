// src/components/auth/RegisterLottie.tsx
'use client';

import { LottieWrapper } from '@/components/ui/LottieWrapper';
import { motion } from 'framer-motion';

// URLs d'animations LottieFiles gratuites
const LOTTIE_URLS = {
  welcome: 'https://assets7.lottiefiles.com/packages/lf20_p1qiqw3w.json', // Animation d'accueil
  signup: 'https://assets7.lottiefiles.com/packages/lf20_ka5k6z8i.json', // Animation d'inscription
  success: 'https://assets2.lottiefiles.com/packages/lf20_1q5t1u5q.json', // Animation de succès
  loading: 'https://assets1.lottiefiles.com/packages/lf20_hgg1jz5s.json', // Animation de chargement
  celebration: 'https://assets4.lottiefiles.com/packages/lf20_1hpvcyuh.json', // Animation de célébration
};

interface RegisterLottieProps {
  type: 'welcome' | 'signup' | 'success' | 'loading' | 'celebration';
  className?: string;
  autoplay?: boolean;
  loop?: boolean;
  speed?: number;
}

export const RegisterLottie = ({
  type,
  className = '',
  autoplay = true,
  loop = true,
  speed = 1,
}: RegisterLottieProps) => {
  const getAnimationConfig = () => {
    switch (type) {
      case 'welcome':
        return {
          url: LOTTIE_URLS.welcome,
          alt: 'Animation de bienvenue',
        };
      case 'signup':
        return {
          url: LOTTIE_URLS.signup,
          alt: 'Animation d\'inscription',
        };
      case 'success':
        return {
          url: LOTTIE_URLS.success,
          alt: 'Animation de succès',
        };
      case 'loading':
        return {
          url: LOTTIE_URLS.loading,
          alt: 'Animation de chargement',
        };
      case 'celebration':
        return {
          url: LOTTIE_URLS.celebration,
          alt: 'Animation de célébration',
        };
      default:
        return {
          url: LOTTIE_URLS.welcome,
          alt: 'Animation',
        };
    }
  };

  const config = getAnimationConfig();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className={`flex items-center justify-center ${className}`}
    >
      <LottieWrapper
        url={config.url}
        autoplay={autoplay}
        loop={loop}
        speed={speed}
        width="100%"
        height="100%"
        className="max-w-sm"
      />
    </motion.div>
  );
};