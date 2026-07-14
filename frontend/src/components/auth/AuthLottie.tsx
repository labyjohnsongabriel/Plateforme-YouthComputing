// src/components/auth/AuthLottie.tsx
'use client';

import { LottieWrapper } from '@/components/ui/LottieWrapper';
import { motion } from 'framer-motion';
import { memo } from 'react';

// URLs d'animations LottieFiles gratuites et professionnelles
export const AUTH_LOTTIE_URLS = {
  // Animation de verrouillage/ sécurité
  lock: 'https://assets7.lottiefiles.com/packages/lf20_p1qiqw3w.json',
  // Animation de connexion
  login: 'https://assets7.lottiefiles.com/packages/lf20_ka5k6z8i.json',
  // Animation de succès
  success: 'https://assets2.lottiefiles.com/packages/lf20_1q5t1u5q.json',
  // Animation de chargement
  loading: 'https://assets1.lottiefiles.com/packages/lf20_hgg1jz5s.json',
  // Animation d'email
  email: 'https://assets4.lottiefiles.com/packages/lf20_jkgzvjys.json',
  // Animation de sécurité
  security: 'https://assets8.lottiefiles.com/packages/lf20_qm8eqtye.json',
  // Animation de mot de passe
  password: 'https://assets10.lottiefiles.com/packages/lf20_1hpvcyuh.json',
};

interface AuthLottieProps {
  type: keyof typeof AUTH_LOTTIE_URLS;
  className?: string;
  autoplay?: boolean;
  loop?: boolean;
  speed?: number;
  width?: number | string;
  height?: number | string;
  fallback?: React.ReactNode;
}

const AuthLottieComponent = memo(({
  type,
  className = '',
  autoplay = true,
  loop = true,
  speed = 1,
  width = '100%',
  height = '100%',
  fallback,
}: AuthLottieProps) => {
  const url = AUTH_LOTTIE_URLS[type] || AUTH_LOTTIE_URLS.login;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={`flex items-center justify-center ${className}`}
    >
      <LottieWrapper
        url={url}
        autoplay={autoplay}
        loop={loop}
        speed={speed}
        width={width}
        height={height}
        fallback={fallback}
        showLoader={true}
        className="max-w-full"
      />
    </motion.div>
  );
});

AuthLottieComponent.displayName = 'AuthLottieComponent';

export const AuthLottie = AuthLottieComponent;