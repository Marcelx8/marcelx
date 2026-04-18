import { render, screen } from '@testing-library/react';
import Contact from '@/components/Contact/Contact';

describe('Contact', () => {
  it('renders the heading', () => {
    render(<Contact />);
    expect(screen.getByRole('heading', { name: /Get in touch/i })).toBeInTheDocument();
  });

  it('renders the email link', () => {
    render(<Contact />);
    expect(screen.getByRole('link', { name: /marcelsteenkamp3@gmail\.com/i })).toBeInTheDocument();
  });

  it('renders social links', () => {
    render(<Contact />);
    expect(screen.getByRole('link', { name: /twitter/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /github/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /linkedin/i })).toBeInTheDocument();
  });
});
