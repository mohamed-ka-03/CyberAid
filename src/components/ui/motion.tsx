import { useEffect, useRef, type ReactNode } from 'react'
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from 'motion/react'

const EASE = [0.2, 0.8, 0.2, 1] as const

/** Apparition douce quand le bloc entre dans l’écran (une seule fois). */
export function Reveal({ children, delay = 0, className, as = 'div' }: { children: ReactNode; delay?: number; className?: string; as?: 'div' | 'section' | 'li' }) {
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.45, delay, ease: EASE }}
    >
      {children}
    </Tag>
  )
}

/** Nombre qui « monte » jusqu’à sa valeur (respecte la réduction des animations). */
export function CountUp({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const reduce = useReducedMotion()
  const mv = useMotionValue(reduce ? value : 0)
  const shown = useTransform(mv, (v) => Math.round(v))

  useEffect(() => {
    if (!inView) return
    if (reduce) {
      mv.set(value)
      return
    }
    const controls = animate(mv, value, { duration: 0.7, ease: EASE })
    return () => controls.stop()
  }, [value, inView, reduce, mv])

  return (
    <motion.span ref={ref} className={className}>
      {shown}
    </motion.span>
  )
}

/** Titre qui se dévoile mot par mot (les espaces restent lisibles par les lecteurs d’écran). */
export function WordsReveal({ text, delay = 0, stagger = 0.045 }: { text: string; delay?: number; stagger?: number }) {
  const words = text.split(' ')
  return (
    <>
      {words.map((w, i) => (
        <span key={i}>
          <motion.span
            className="inline-block"
            initial={{ y: '0.35em', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: delay + i * stagger, ease: EASE }}
          >
            {w}
          </motion.span>
          {i < words.length - 1 && ' '}
        </span>
      ))}
    </>
  )
}
