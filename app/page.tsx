import Nav from '@/components/Nav/Nav';
import Hero from '@/components/Hero/Hero';
import About from '@/components/About/About';
import Skills from '@/components/Skills/Skills';
import Work from '@/components/Work/Work';
import Contact from '@/components/Contact/Contact';

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <About />
        <Skills />
        <Work />
        <Contact />
      </main>
      <footer style={{
        padding: '40px',
        borderTop: '1px solid var(--line)',
        fontFamily: 'var(--font-mono)',
        fontSize: '11px',
        color: 'var(--ink-faint)',
        letterSpacing: '0.1em',
        display: 'flex',
        justifyContent: 'space-between',
        textTransform: 'uppercase',
      }}>
        <span>© 2026 MarcelsDev — All rights reserved</span>
        <span>Built with Three.js · Designed in the dark</span>
      </footer>
    </>
  );
}
