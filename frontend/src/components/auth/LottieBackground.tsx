// src/components/auth/LottieBackground.tsx
'use client';

import { motion } from 'framer-motion';
import { LottieWrapper } from '@/components/ui/LottieWrapper';

export const LottieBackground = () => {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none">
      {/* Animation de fond flottante */}
      <motion.div
        className="absolute top-20 right-20 w-72 h-72 opacity-20"
        animate={{
          y: [0, -20, 0],
          rotate: [0, 5, 0],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        <LottieWrapper
          url="https://assets10.lottiefiles.com/packages/lf20_qm8eqtye.json"
          autoplay={true}
          loop={true}
          speed={0.6}
        />
      </motion.div>

      {/* Deuxième animation flottante */}
      <motion.div
        className="absolute bottom-20 left-20 w-56 h-56 opacity-15"
        animate={{
          y: [0, 15, 0],
          rotate: [0, -5, 0],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: 1,
        }}
      >
        <LottieWrapper
          url="https://assets4.lottiefiles.com/packages/lf20_hgg1jz5s.json"
          autoplay={true}
          loop={true}
          speed={0.5}
        />
      </motion.div>

      {/* Troisième animation flottante */}
      <motion.div
        className="absolute top-1/2 left-1/4 w-40 h-40 opacity-10"
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.1, 0.2, 0.1],
        }}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: 0.5,
        }}
      >
        <LottieWrapper
          url="https://assets8.lottiefiles.com/packages/lf20_jkgzvjys.json"
          autoplay={true}
          loop={true}
          speed={0.7}
        />
      </motion.div>
    </div>
  );
};