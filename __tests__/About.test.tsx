import { render, screen } from '@testing-library/react';
import About from '@/components/About/About';

describe('About', () => {
  it('renders the section heading', () => {
    render(<About />);
    expect(screen.getByRole('heading', { name: /About/i })).toBeInTheDocument();
  });

  it('renders the status badge', () => {
    render(<About />);
    expect(screen.getByText(/open to work/i)).toBeInTheDocument();
  });

  it('renders the signal card', () => {
    render(<About />);
    expect(screen.getByText('ROLE')).toBeInTheDocument();
    expect(screen.getByText('STACK')).toBeInTheDocument();
  });
});
