export interface Skill {
  name: string;
  cat: string;
}

export interface Project {
  idx: string;
  ttl: string;
  tag: string;
  stack: string;
  yr: string;
}

export const SKILLS: readonly Skill[] = [
  { name: 'Next.js',       cat: 'Frontend' },
  { name: 'React',         cat: 'Frontend' },
  { name: 'TypeScript',    cat: 'Language' },
  { name: 'Java',          cat: 'Backend' },
  { name: 'PostgreSQL',    cat: 'Database' },
  { name: 'AWS',           cat: 'Cloud' },
  { name: 'Blender',       cat: '3D' },
  { name: 'After Effects', cat: 'Motion' },
  { name: 'Photoshop',     cat: 'Design' },
  { name: 'Illustrator',   cat: 'Design' },
  { name: 'Premiere Pro',  cat: 'Video' },
  { name: 'AI Gen',        cat: 'Image · Voice · Video' },
];

export const PROJECTS: readonly Project[] = [
  { idx: '01', ttl: 'Orbital',      tag: 'Blockchain dApp',     stack: 'Next · TS · Solidity',      yr: '2025' },
  { idx: '02', ttl: 'Lumen Studio', tag: 'AI generative tool',  stack: 'Next · Python · Diffusion',  yr: '2025' },
  { idx: '03', ttl: 'Project 08',   tag: '3D brand microsite',  stack: 'Three.js · Blender · GLSL',  yr: '2024' },
  { idx: '04', ttl: 'Signal Deck',  tag: 'Analytics platform',  stack: 'Next · Java · PSQL · AWS',   yr: '2024' },
  { idx: '05', ttl: 'Reel Engine',  tag: 'Short-form video AI', stack: 'Ae · Pr · AI voice/video',   yr: '2023' },
];
