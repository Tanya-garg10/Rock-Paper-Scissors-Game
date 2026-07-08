'use client'

import { useEffect, useState } from 'react'

interface Particle {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  rotation: number
  vr: number
  life: number
}

interface ConfettiProps {
  trigger?: boolean
}

export function Confetti({ trigger = false }: ConfettiProps) {
  const [particles, setParticles] = useState<Particle[]>([])
  const [isActive, setIsActive] = useState(false)

  useEffect(() => {
    if (!trigger) return

    setIsActive(true)
    const newParticles: Particle[] = []

    // Create confetti particles
    for (let i = 0; i < 50; i++) {
      newParticles.push({
        id: i,
        x: Math.random() * 100,
        y: -10,
        vx: (Math.random() - 0.5) * 6,
        vy: Math.random() * 4 + 2,
        rotation: Math.random() * 360,
        vr: (Math.random() - 0.5) * 20,
        life: 1,
      })
    }

    setParticles(newParticles)

    // Animation loop
    const interval = setInterval(() => {
      setParticles((prev) =>
        prev
          .map((p) => ({
            ...p,
            x: p.x + p.vx,
            y: p.y + p.vy,
            vy: p.vy + 0.1, // gravity
            rotation: p.rotation + p.vr,
            life: p.life - 0.02,
          }))
          .filter((p) => p.life > 0)
      )
    }, 30)

    // Stop after animation completes
    const timeout = setTimeout(() => {
      setIsActive(false)
      clearInterval(interval)
    }, 3000)

    return () => {
      clearInterval(interval)
      clearTimeout(timeout)
    }
  }, [trigger])

  if (!isActive && particles.length === 0) return null

  const confettiEmojis = ['🎉', '🎊', '⭐', '🌟', '✨', '🎈', '🏆']

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute text-2xl"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            opacity: particle.life,
            transform: `rotate(${particle.rotation}deg) scale(${particle.life})`,
            transition: 'none',
          }}
        >
          {confettiEmojis[Math.floor(Math.random() * confettiEmojis.length)]}
        </div>
      ))}
    </div>
  )
}
