import { PROJECTS } from '@/lib/data';
import styles from './Work.module.css';

export default function Work() {
  return (
    <section id="work">
      <div className="sec-head">
        <span className="sec-num">/ 03</span>
        <h2 className="sec-title">Selected Work</h2>
        <span className="sec-rule" />
      </div>
      <div className={styles.list}>
        {PROJECTS.map((p) => (
          <div key={p.idx} className={styles.project}>
            <span className={styles.idx}>{p.idx}</span>
            <span className={styles.ttl}>
              {p.ttl}
              <span className={styles.tag}>{p.tag}</span>
            </span>
            <span className={styles.stack}>{p.stack}</span>
            <span className={styles.yr}>{p.yr}</span>
            <svg className={styles.arrow} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M7 17 L17 7 M9 7 H17 V15" />
            </svg>
          </div>
        ))}
      </div>
    </section>
  );
}
