import React from 'react';
import { motion, useReducedMotion, AnimatePresence } from 'motion/react';

/**
 * MotionKit.io-inspired React + Motion primitives
 * Strictly animates transform & opacity with prefers-reduced-motion support.
 */

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];

export function MotionReveal({ children, delay = 0, y = 18, className = '' }) {
  const shouldReduce = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduce ? { opacity: 1 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function MotionStaggerGroup({ children, className = '', stagger = 0.04 }) {
  const shouldReduce = useReducedMotion();

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.04 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: shouldReduce ? 0 : stagger,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function MotionStaggerItem({ children, className = '' }) {
  const shouldReduce = useReducedMotion();

  return (
    <motion.div
      variants={{
        hidden: shouldReduce ? { opacity: 1 } : { opacity: 0, y: 16 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.45, ease: EASE_OUT_EXPO },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function MotionStepPanel({ stepKey, children, className = '' }) {
  const shouldReduce = useReducedMotion();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={stepKey}
        initial={shouldReduce ? { opacity: 1 } : { opacity: 0, x: 14 }}
        animate={{ opacity: 1, x: 0 }}
        exit={shouldReduce ? { opacity: 1 } : { opacity: 0, x: -14 }}
        transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export function MotionScaleTap({ children, className = '' }) {
  const shouldReduce = useReducedMotion();

  return (
    <motion.div
      whileHover={shouldReduce ? undefined : { y: -2 }}
      whileTap={shouldReduce ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
