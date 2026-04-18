import { render, screen } from '@testing-library/react';
import Nav from '@/components/Nav/Nav';

describe('Nav', () => {
  it('renders the brand name', () => {
    render(<Nav />);
    expect(screen.getByRole('link', { name: /Marcel/i })).toBeInTheDocument();
  });

  it('renders all four nav links', () => {
    render(<Nav />);
    expect(screen.getByRole('link', { name: /About/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Skills/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Work/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Contact/i })).toBeInTheDocument();
  });

  it('renders the Get in touch CTA', () => {
    render(<Nav />);
    expect(screen.getByRole('link', { name: /get in touch/i })).toBeInTheDocument();
  });
});
