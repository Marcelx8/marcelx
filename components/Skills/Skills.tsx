import { SKILLS } from '@/lib/data';
import styles from './Skills.module.css';

export default function Skills() {
  return (
    <section id="skills">
      <div className="sec-head">
        <span className="sec-num">/ 02</span>
        <h2 className="sec-title">Toolkit</h2>
        <span className="sec-rule" />
      </div>
      <div className={styles.grid}>
        {SKILLS.map((skill) => (
          <div key={skill.name} className={styles.skill}>
            <svg className={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="12" cy="12" r="9" />
              <path d="M7 12 h10 M12 7 v10" />
            </svg>
            <div className={styles.name}>{skill.name}</div>
            <div className={styles.cat}>{skill.cat}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
