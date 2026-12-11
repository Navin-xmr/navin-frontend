import { render } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import TableSkeleton from './TableSkeleton';

describe('TableSkeleton', () => {
  it('renders with default rows and columns', () => {
    const { container } = render(<TableSkeleton />);
    const rows = container.querySelectorAll('tr');
    // 1 header row + 5 default body rows
    expect(rows).toHaveLength(6);
    const headerCells = rows[0].querySelectorAll('th, td');
    expect(headerCells).toHaveLength(4);
  });

  it('renders custom number of rows', () => {
    const { container } = render(<TableSkeleton rows={3} />);
    const rows = container.querySelectorAll('tr');
    // 1 header row + 3 body rows
    expect(rows).toHaveLength(4);
  });

  it('renders custom number of columns', () => {
    const { container } = render(<TableSkeleton columns={6} />);
    const rows = container.querySelectorAll('tr');
    const headerCells = rows[0].querySelectorAll('th, td');
    expect(headerCells).toHaveLength(6);
  });

  it('renders header and body row counts correctly', () => {
    const { container } = render(<TableSkeleton rows={2} columns={3} />);
    const rows = container.querySelectorAll('tr');
    expect(rows).toHaveLength(3);
    const headerCells = rows[0].querySelectorAll('th, td');
    expect(headerCells).toHaveLength(3);
    const bodyRows = Array.from(rows).slice(1);
    expect(bodyRows).toHaveLength(2);
    bodyRows.forEach((row) => {
      expect(row.querySelectorAll('th, td')).toHaveLength(3);
    });
  });

  it('propagates the variant prop to every cell skeleton', () => {
    const { container } = render(<TableSkeleton rows={2} columns={2} variant="shimmer" />);
    const blocks = container.querySelectorAll('[aria-hidden="true"]');
    // 2 header cells + 2x2 body cells
    expect(blocks).toHaveLength(6);
    blocks.forEach((block) => {
      expect(block).not.toHaveClass('animate-pulse');
      expect(block.querySelector('.animate-shimmer')).not.toBeNull();
    });
  });

  it('rounds the last column fully to mimic a status pill', () => {
    const { container } = render(<TableSkeleton rows={1} columns={3} />);
    const bodyCells = container.querySelectorAll('tbody td [aria-hidden="true"]');
    expect(bodyCells[2]).toHaveClass('rounded-full');
    expect(bodyCells[0]).toHaveClass('rounded-md');
  });
});
