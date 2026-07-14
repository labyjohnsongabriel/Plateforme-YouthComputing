// src/components/ui/LottieWrapper.tsx
'use client';

import { Player } from '@lottiefiles/react-lottie-player';
import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface LottieWrapperProps {
  src?: string;
  url?: string;
  animationData?: any;
  autoplay?: boolean;
  loop?: boolean;
  speed?: number;
  className?: string;
  style?: React.CSSProperties;
  width?: number | string;
  height?: number | string;
  onLoad?: () => void;
  onError?: () => void;
  onComplete?: () => void;
  fallback?: React.ReactNode;
  showLoader?: boolean;
}

export const LottieWrapper = ({
  src,
  url,
  animationData,
  autoplay = true,
  loop = true,
  speed = 1,
  className = '',
  style,
  width = '100%',
  height = '100%',
  onLoad,
  onError,
  onComplete,
  fallback,
  showLoader = true,
}: LottieWrapperProps) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [data, setData] = useState<any>(null);
  const playerRef = useRef<any>(null);

  // Chargement des données d'animation
  useEffect(() => {
    const loadAnimation = async () => {
      if (src && !animationData) {
        try {
          const response = await fetch(src);
          if (!response.ok) throw new Error('Failed to load animation');
          const json = await response.json();
          setData(json);
        } catch (error) {
          console.error('Error loading animation:', error);
          setHasError(true);
        }
      } else if (animationData) {
        setData(animationData);
      } else if (url) {
        // Utiliser l'URL directement avec le player
        setData(url);
      }
    };

    loadAnimation();
  }, [src, url, animationData]);

  const handleLoad = () => {
    setIsLoading(false);
    onLoad?.();
  };

  const handleError = () => {
    setHasError(true);
    setIsLoading(false);
    onError?.();
  };

  // Fallback en cas d'erreur
  if (hasError) {
    return fallback ? (
      <>{fallback}</>
    ) : (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <div className="w-16 h-16 mb-4 text-red-500/50">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p className="text-sm text-white/40">Animation non disponible</p>
      </div>
    );
  }

  return (
    <div 
      className={`relative ${className}`} 
      style={{ width, height, ...style }}
    >
      {/* Loader */}
      <AnimatePresence>
        {isLoading && showLoader && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <div className="w-10 h-10 border-3 border-[#F13544]/20 border-t-[#F13544] rounded-full animate-spin" />
          </motion.div>
        )}
      </AnimatePresence>

      <Player
        ref={playerRef}
        src={data || url || src}
        autoplay={autoplay}
        loop={loop}
        speed={speed}
        onLoad={handleLoad}
        onError={handleError}
        onEvent={(event) => {
          if (event === 'complete') onComplete?.();
        }}
        className="w-full h-full"
        style={{ 
          width: '100%', 
          height: '100%',
          opacity: isLoading ? 0 : 1,
          transition: 'opacity 0.3s ease'
        }}
        controls={false}
        background="transparent"
        rendererSettings={{
          preserveAspectRatio: 'xMidYMid slice',
          clearCanvas: true,
          progressiveLoad: true,
          hideOnTransparent: true,
        }}
      />
    </div>
  );
};