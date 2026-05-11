export const fadeUp = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
  transition: { duration: 0.45, ease: 'easeOut' }
};

export const stagger = {
  animate: {
    transition: {
      staggerChildren: 0.08
    }
  }
};

export const scaleHover = {
  whileHover: { scale: 1.02, y: -2 },
  whileTap: { scale: 0.98 }
};