'use client';

import { useEffect, useRef } from 'react';
import styles from './Hero.module.css';

export default function Hero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !heroRef.current) return;
    let cleanup: (() => void) | undefined;
    // Dynamic import keeps Three.js out of SSR bundle
    import('./scene').then(({ initScene }) => {
      if (canvasRef.current && heroRef.current) {
        cleanup = initScene(canvasRef.current, heroRef.current);
      }
    });
    return () => cleanup?.();
  }, []);

  return (
    <section className={styles.hero} id="top" ref={heroRef}>
      <canvas id="hero-canvas" ref={canvasRef} className={styles.canvas} />

      <div className={styles.content}>
        <div className={styles.kicker}>
          <span className={styles.dot} />
          Frontend × Backend × Design × AI
        </div>
        <h1 className={styles.title}>
          Marcel<span className={`${styles.grad} ${styles.x}`}>×</span>
          <span className={styles.inf}>∞</span>
        </h1>
        <p className={styles.sub}>
          Versatile frontend developer crafting responsive web applications,
          expressive motion, and AI-driven experiences — across the full spectrum of tech.
        </p>
      </div>

      <div className={styles.meta}>
        <div className={styles.coords}>
          <span>LAT 00.000°N</span>
          <span>LNG 00.000°W</span>
          <span>SYS.MARCEL × ∞</span>
        </div>
        <div className={styles.scrollCue}>
          <span className={`${styles.scrollLabel} mono`}>SCROLL</span>
          <span className={styles.bar} />
        </div>
        <div className={`${styles.coords} ${styles.right}`}>
          <span>v2026.4</span>
          <span>NODE::ONLINE</span>
        </div>
      </div>
    </section>
  );
}
