import { createElement } from 'react';
import type { Easing } from 'motion/react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { canUseVisualMotion } from '../lib/env';
import BlurText, {
  type BlurTextStaggerFrom,
  type BlurTextTag,
  type BlurTextTrigger,
} from './reactbits/BlurText/BlurText';

const REVEAL_EASE: Easing = [0.16, 1, 0.3, 1];

interface TextRevealProps {
  text: string;
  as?: BlurTextTag;
  id?: string;
  className?: string;
  trigger?: BlurTextTrigger;
  animateBy?: 'words' | 'letters';
  staggerFrom?: BlurTextStaggerFrom;
  delay?: number;
  stepDuration?: number;
  blur?: number;
  distance?: number;
  threshold?: number;
  rootMargin?: string;
  suffix?: string;
  ease?: Easing;
}

/**
 * A clean word-by-word blur reveal built on the free React Bits BlurText
 * component. Static text is rendered whenever visual motion is unavailable
 * or the visitor prefers reduced motion.
 */
export function TextReveal({
  text,
  as = 'span',
  id,
  className,
  trigger = 'view',
  animateBy = 'words',
  staggerFrom = 'start',
  delay = 36,
  stepDuration = 0.62,
  blur = 7,
  distance = 10,
  threshold = 0.15,
  rootMargin = '0px 0px -8% 0px',
  suffix,
  ease = REVEAL_EASE,
}: TextRevealProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const needsObserver = trigger === 'view';
  const canAnimate =
    !prefersReducedMotion &&
    canUseVisualMotion() &&
    (!needsObserver || typeof IntersectionObserver !== 'undefined');

  if (!canAnimate) {
    return createElement(as, { id, className }, text);
  }

  const classes = ['text-reveal', className].filter(Boolean).join(' ');

  return (
    <BlurText
      as={as}
      id={id}
      text={text}
      suffix={suffix}
      suffixClassName={suffix ? 'text-reveal__suffix' : undefined}
      className={classes}
      trigger={trigger}
      animateBy={animateBy}
      staggerFrom={staggerFrom}
      delay={delay}
      stepDuration={stepDuration}
      blur={blur}
      distance={distance}
      threshold={threshold}
      rootMargin={rootMargin}
      animationFrom={{ opacity: 0, filter: `blur(${blur}px)`, y: distance }}
      animationTo={[{ opacity: 1, filter: 'blur(0px)', y: 0 }]}
      easing={ease}
    />
  );
}
