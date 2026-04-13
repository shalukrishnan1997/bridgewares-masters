'use client';

import { useEffect, useState, type ComponentPropsWithoutRef } from 'react';
import { useMotionValue, useSpring } from 'motion/react';

import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { cn } from '@/lib/utils';

interface NumberTickerProps extends ComponentPropsWithoutRef<'span'> {
  value: number;
  startValue?: number;
  direction?: 'up' | 'down';
  delay?: number;
  decimalPlaces?: number;
}

export function NumberTicker({
  value,
  startValue = 0,
  direction = 'up',
  delay = 0,
  className,
  decimalPlaces = 0,
  ...props
}: NumberTickerProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const motionValue = useMotionValue(direction === 'down' ? value : startValue);
  const springValue = useSpring(motionValue, {
    damping: 60,
    stiffness: 100,
  });

  const formatNum = (n: number) =>
    Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimalPlaces,
      maximumFractionDigits: decimalPlaces,
    }).format(Number(n.toFixed(decimalPlaces)));

  const [display, setDisplay] = useState(() =>
    formatNum(direction === 'down' ? value : startValue)
  );

  useEffect(() => {
    const target = direction === 'down' ? startValue : value;
    const fmt = (n: number) =>
      Intl.NumberFormat('en-US', {
        minimumFractionDigits: decimalPlaces,
        maximumFractionDigits: decimalPlaces,
      }).format(Number(n.toFixed(decimalPlaces)));

    if (prefersReducedMotion) {
      motionValue.set(target);
      setDisplay(fmt(target));
      return;
    }

    const timer = setTimeout(() => {
      motionValue.set(target);
    }, delay * 1000);

    return () => clearTimeout(timer);
  }, [
    motionValue,
    delay,
    value,
    direction,
    startValue,
    prefersReducedMotion,
    decimalPlaces,
  ]);

  useEffect(() => {
    return springValue.on('change', (latest) => {
      setDisplay(
        Intl.NumberFormat('en-US', {
          minimumFractionDigits: decimalPlaces,
          maximumFractionDigits: decimalPlaces,
        }).format(Number(latest.toFixed(decimalPlaces)))
      );
    });
  }, [springValue, decimalPlaces]);

  return (
    <span
      className={cn(
        'inline-block tracking-wider text-black tabular-nums dark:text-white',
        className
      )}
      {...props}
    >
      {display}
    </span>
  );
}
