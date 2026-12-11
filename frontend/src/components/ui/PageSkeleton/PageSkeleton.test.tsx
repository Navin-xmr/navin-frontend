import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import PageSkeleton from './PageSkeleton';

describe('PageSkeleton', () => {
  it('renders an accessible loading status', () => {
    render(<PageSkeleton />);

    const status = screen.getByRole('status', { name: 'Loading page…' });
    expect(status).toBeInTheDocument();
    expect(status).toHaveClass('animate-pulse');
  });

  it('renders the expected number of placeholder blocks', () => {
    render(<PageSkeleton />);
    const status = screen.getByRole('status');

    // one header bar + a list wrapper holding the row placeholders
    expect(status.querySelectorAll('div')).toHaveLength(6);
  });

  it('renders one header block and four row blocks', () => {
    render(<PageSkeleton />);
    const status = screen.getByRole('status');

    const [header, list] = Array.from(status.children);
    expect(header).toHaveClass('h-8');
    expect(header.children).toHaveLength(0);
    expect(list).toHaveClass('space-y-4');
    expect(list.children).toHaveLength(4);
    Array.from(list.children).forEach((row) => expect(row).toHaveClass('h-16', 'rounded-xl'));
  });
});
