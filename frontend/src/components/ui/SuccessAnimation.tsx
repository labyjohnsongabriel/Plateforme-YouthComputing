// components/ui/SuccessAnimation.tsx
'use client'

import { useEffect, useState } from 'react'
import { LottieWrapper } from './LottieWrapper'

interface SuccessAnimationProps {
  onComplete?: () => void
  size?: number
  text?: string
  className?: string
}

export function SuccessAnimation({
  onComplete,
  size = 200,
  text = 'Succès !',
  className = ''
}: SuccessAnimationProps) {
  const [isComplete, setIsComplete] = useState(false)

  const handleComplete = () => {
    setIsComplete(true)
    if (onComplete) onComplete()
  }

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div style={{ width: size, height: size }}>
        <LottieWrapper
          src="/animations/success.json"
          autoplay={true}
          loop={false}
          speed={1}
          onComplete={handleComplete}
        />
      </div>
      {text && isComplete && (
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 text-green-400 text-lg font-bold"
        >
          {text}
        </motion.p>
      )}
    </div>
  )
}