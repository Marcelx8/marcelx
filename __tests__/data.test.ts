import { SKILLS, PROJECTS } from '@/lib/data';

describe('SKILLS', () => {
  it('has 12 entries each with name and cat', () => {
    expect(SKILLS).toHaveLength(12);
    SKILLS.forEach((s) => {
      expect(s).toHaveProperty('name');
      expect(s).toHaveProperty('cat');
    });
  });
});

describe('PROJECTS', () => {
  it('has 5 entries each with idx, ttl, tag, stack, yr', () => {
    expect(PROJECTS).toHaveLength(5);
    PROJECTS.forEach((p) => {
      expect(p).toHaveProperty('idx');
      expect(p).toHaveProperty('ttl');
      expect(p).toHaveProperty('tag');
      expect(p).toHaveProperty('stack');
      expect(p).toHaveProperty('yr');
    });
  });
});
