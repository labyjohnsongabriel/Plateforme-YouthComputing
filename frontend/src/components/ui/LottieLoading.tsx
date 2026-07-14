// components/ui/LottieLoading.tsx
'use client'

import { LottieWrapper } from './LottieWrapper'

interface LottieLoadingProps {
  size?: number
  text?: string
  className?: string
}

export function LottieLoading({
  size = 80,
  text = 'Chargement...',
  className = ''
}: LottieLoadingProps) {
  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div style={{ width: size, height: size }}>
        <LottieWrapper
          src="/animations/loading.json"
          autoplay={true}
          loop={true}
          speed={1}
        />
      </div>
      {text && (
        <p className="mt-4 text-gray-400 text-sm font-medium animate-pulse">
          {text}
        </p>
      )}
    </div>
  )
}

export { LottieLoading as LoadingAnimation }