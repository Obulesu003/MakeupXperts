"use client";

import { useState, useEffect, useRef } from "react";
import styles from "./AnimatedStats.module.css";

interface Stat {
  icon: React.ReactNode;
  number: number;
  suffix?: string;
  label: string;
  delay?: number;
}

interface AnimatedStatsProps {
  stats: Stat[];
}

function useCountUp(
  end: number,
  duration: number = 2000,
  isVisible: boolean = false,
) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isVisible) return;

    let startTime: number;
    let animationFrame: number;

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);

      setCount(Math.floor(progress * end));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationFrame);
  }, [end, duration, isVisible]);

  return count;
}

function StatItem({
  stat,
  isVisible,
  index,
}: {
  stat: Stat;
  isVisible: boolean;
  index: number;
}) {
  const count = useCountUp(stat.number, 2000, isVisible);

  return (
    <div
      className={styles.statCard}
      style={{ transitionDelay: `${(stat.delay || index) * 0.1}s` }}
    >
      <div className={styles.statIcon}>{stat.icon}</div>
      <div className={styles.statContent}>
        <span className={styles.statNumber}>
          {count.toLocaleString()}
          {stat.suffix}
        </span>
        <span className={styles.statLabel}>{stat.label}</span>
      </div>
    </div>
  );
}

export default function AnimatedStats({ stats }: AnimatedStatsProps) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.3 },
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={styles.stats}>
      {stats.map((stat, index) => (
        <StatItem key={index} stat={stat} isVisible={isVisible} index={index} />
      ))}
    </div>
  );
}
