import { render, screen } from '@testing-library/react';
import Work from '@/components/Work/Work';

describe('Work', () => {
  it('renders the section heading', () => {
    render(<Work />);
    expect(screen.getByRole('heading', { name: /Selected Work/i })).toBeInTheDocument();
  });

  it('renders all 5 projects', () => {
    render(<Work />);
    expect(screen.getByText('Orbital')).toBeInTheDocument();
    expect(screen.getByText('Lumen Studio')).toBeInTheDocument();
    expect(screen.getByText('Project 08')).toBeInTheDocument();
    expect(screen.getByText('Signal Deck')).toBeInTheDocument();
    expect(screen.getByText('Reel Engine')).toBeInTheDocument();
  });
});
