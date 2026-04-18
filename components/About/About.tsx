import styles from './About.module.css';

export default function About() {
  return (
    <section id="about">
      <div className="sec-head">
        <span className="sec-num">/ 01</span>
        <h2 className="sec-title">About</h2>
        <span className="sec-rule" />
      </div>
      <div className={styles.grid}>
        <div className={styles.body}>
          <p>
            I&apos;m a frontend developer with a strong foundation in user-centered design
            and clean, maintainable code — and a restless curiosity that pushes me
            across every adjacent discipline.
          </p>
          <p>
            My work includes complex, responsive web applications, blockchain
            integrations, and seamless experiences built with modern tools like
            Next.js and TypeScript. Beyond the stack, I explore backend systems,
            3D animation, and AI-driven generation — Blender, Photoshop, After Effects,
            and the full toolbox of image, voice, and video models.
          </p>
          <p>
            Collaboration and knowledge-sharing are central to how I work.
            I write code that other developers can follow and extend, and I&apos;m
            always looking for ways to elevate the team and the product together.
          </p>
        </div>
        <aside className={styles.card}>
          <h3>/ Signal</h3>
          <div className={styles.row}><span className={styles.k}>ROLE</span><span className={styles.v}>Frontend / Full-Spectrum</span></div>
          <div className={styles.row}><span className={styles.k}>STACK</span><span className={styles.v}>Next.js · TS · Java · PSQL</span></div>
          <div className={styles.row}><span className={styles.k}>CLOUD</span><span className={styles.v}>AWS</span></div>
          <div className={styles.row}><span className={styles.k}>DESIGN</span><span className={styles.v}>Ps · Ai · Ae · Pr</span></div>
          <div className={styles.row}><span className={styles.k}>3D / GEN</span><span className={styles.v}>Blender · AI Img/Voice/Video</span></div>
          <div className={styles.row}>
            <span className={styles.k}>STATUS</span>
            <span className={`${styles.v} ${styles.open}`}>● Open to work</span>
          </div>
        </aside>
      </div>
    </section>
  );
}
