import styles from './Contact.module.css';

const SOCIALS = [
  { label: 'X / Twitter', handle: '@marcelx8', href: 'https://x.com/marcelx8' },
  { label: 'GitHub',      handle: '@marcelx8', href: 'https://github.com/marcelx8' },
  { label: 'LinkedIn',    handle: '/in/marcelsteenkamp', href: 'https://linkedin.com/in/marcelsteenkamp' },
  { label: 'Dribbble',    handle: '@marcelx8', href: 'https://dribbble.com/marcelx8' },
];

export default function Contact() {
  return (
    <section id="contact">
      <div className="sec-head">
        <span className="sec-num">/ 04</span>
        <h2 className="sec-title">Get in touch</h2>
        <span className="sec-rule" />
      </div>
      <div className={styles.wrap}>
        <div className={styles.grid}>
          <div>
            <h3 className={styles.lede}>
              Have an idea that deserves{' '}
              <span className="grad">infinite</span> attention? Let&apos;s build it.
            </h3>
            <a className={styles.email} href="mailto:marcelsteenkamp3@gmail.com">
              marcelsteenkamp3@gmail.com
              <span style={{ fontSize: 14 }}>↗</span>
            </a>
          </div>
          <div className={styles.socials}>
            {SOCIALS.map((s) => (
              <a key={s.label} href={s.href} className={styles.social} target="_blank" rel="noopener noreferrer">
                <span>{s.label}</span>
                <span className={styles.handle}>{s.handle} ↗</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
