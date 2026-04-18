import styles from './Nav.module.css';

export default function Nav() {
  return (
    <nav className={styles.nav}>
      <a href="#top" className={styles.brand}>
        <span className={styles.mk}>∞</span>
        <span>Marcel<span className={styles.accent}>×</span>8</span>
      </a>
      <div className={styles.links}>
        <a href="#about"><span className={styles.idx}>01</span>About</a>
        <a href="#skills"><span className={styles.idx}>02</span>Skills</a>
        <a href="#work"><span className={styles.idx}>03</span>Work</a>
        <a href="#contact"><span className={styles.idx}>04</span>Contact</a>
      </div>
      <a href="#contact" className={styles.cta}>Get in touch</a>
    </nav>
  );
}
