// components/ui/AnimatedIcon.tsx
'use client'

import { useEffect, useRef, useState } from 'react'
import { Player } from '@lottiefiles/react-lottie-player'

interface AnimatedIconProps {
  src: string
  size?: number | string
  className?: string
  onClick?: () => void
  hover?: boolean
  autoplay?: boolean
  loop?: boolean
}

export function AnimatedIcon({
  src,
  size = 48,
  className = '',
  onClick,
  hover = true,
  autoplay = true,
  loop = true
}: AnimatedIconProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const playerRef = useRef<any>(null)

  useEffect(() => {
    if (autoplay && playerRef.current) {
      playerRef.current.play()
    }
  }, [autoplay])

  const handleMouseEnter = () => {
    setIsHovered(true)
    if (hover && playerRef.current) {
      playerRef.current.play()
    }
  }

  const handleMouseLeave = () => {
    setIsHovered(false)
    if (hover && playerRef.current) {
      playerRef.current.stop()
    }
  }

  const handleClick = () => {
    if (onClick) onClick()
    if (playerRef.current) {
      playerRef.current.play()
    }
  }

  return (
    <div
      className={`animated-icon ${className}`}
      style={{ 
        width: size, 
        height: size,
        cursor: onClick ? 'pointer' : 'default'
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
    >
      <Player
        ref={playerRef}
        src={src}
        loop={loop}
        autoplay={autoplay}
        style={{ width: '100%', height: '100%' }}
      />
    </div>
  )
}