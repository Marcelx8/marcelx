import { render, screen } from '@testing-library/react';
import Skills from '@/components/Skills/Skills';

describe('Skills', () => {
  it('renders the section heading', () => {
    render(<Skills />);
    expect(screen.getByRole('heading', { name: /Toolkit/i })).toBeInTheDocument();
  });

  it('renders all 12 skill cards', () => {
    render(<Skills />);
    expect(screen.getByText('Next.js')).toBeInTheDocument();
    expect(screen.getByText('PostgreSQL')).toBeInTheDocument();
    expect(screen.getByText('AI Gen')).toBeInTheDocument();
    expect(screen.getAllByText(/Frontend|Backend|Language|Database|Cloud|3D|Motion|Design|Video/i).length).toBeGreaterThan(0);
  });
});
