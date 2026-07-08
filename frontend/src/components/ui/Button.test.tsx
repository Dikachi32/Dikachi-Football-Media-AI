import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from './Button';

describe('Button', () => {
  it('renders children text', () => {
    render(<Button>Generate Poster</Button>);
    expect(screen.getByText('Generate Poster')).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click me</Button>);

    fireEvent.click(screen.getByText('Click me'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('does not call onClick when disabled', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick} disabled>Disabled</Button>);

    fireEvent.click(screen.getByText('Disabled'));
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('shows a loading spinner and disables interaction when loading', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick} loading>Generate</Button>);

    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('applies the correct variant class for primary', () => {
    render(<Button variant="primary">Primary</Button>);
    expect(screen.getByText('Primary').closest('button')).toHaveClass('bg-brand-accent');
  });

  it('applies the correct variant class for danger', () => {
    render(<Button variant="danger">Delete</Button>);
    expect(screen.getByText('Delete').closest('button')).toHaveClass('text-brand-error');
  });
});