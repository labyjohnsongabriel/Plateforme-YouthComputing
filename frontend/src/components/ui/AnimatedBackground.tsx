// components/ui/AnimatedBackground.tsx
'use client'

import { LottieWrapper } from './LottieWrapper'

interface AnimatedBackgroundProps {
  animation: string
  opacity?: number
  className?: string
  children?: React.ReactNode
  speed?: number
}

export function AnimatedBackground({
  animation,
  opacity = 0.1,
  className = '',
  children,
  speed = 0.5
}: AnimatedBackgroundProps) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{ opacity }}
      >
        <LottieWrapper
          src={animation}
          autoplay={true}
          loop={true}
          speed={speed}
          style={{ 
            width: '100%', 
            height: '100%',
            objectFit: 'cover'
          }}
        />
      </div>
      <div className="relative z-10">
        {children}
      </div>
    </div>
  )
}