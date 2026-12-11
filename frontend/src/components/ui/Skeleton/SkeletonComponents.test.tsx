import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import {
  CardSkeleton,
  TableSkeleton,
  TableRowSkeleton,
  ShipmentsTableSkeleton,
  ProfileSkeleton,
  ShipmentCardSkeleton,
  DashboardWidgetSkeleton,
} from './index';

// Smoke-level coverage of every skeleton exported from the barrel.
// Fragment-based skeletons render one top-level element per item.
const topLevel = (container: HTMLElement) => Array.from(container.children);
const expectShimmer = (container: HTMLElement) => {
  const blocks = container.querySelectorAll('[aria-hidden="true"]');
  expect(blocks.length).toBeGreaterThan(0);
  blocks.forEach((block) => {
    expect(block).not.toHaveClass('animate-pulse');
    expect(block.querySelector('.animate-shimmer')).not.toBeNull();
  });
};

const renderRows = (ui: React.ReactElement) =>
  render(
    <table>
      <tbody>{ui}</tbody>
    </table>,
  );

describe('SkeletonComponents', () => {
  describe('CardSkeleton', () => {
    it('renders a single card by default', () => {
      const { container } = render(<CardSkeleton />);
      expect(topLevel(container)).toHaveLength(1);
    });

    it('renders the number of cards specified by count', () => {
      const { container } = render(<CardSkeleton count={3} />);
      expect(topLevel(container)).toHaveLength(3);
    });

    it('forwards the variant prop to child Skeleton elements', () => {
      const { container } = render(<CardSkeleton variant="shimmer" />);
      expectShimmer(container);
    });
  });

  describe('TableSkeleton', () => {
    it('renders one header cell per column', () => {
      const { container } = render(<TableSkeleton rows={3} columns={4} />);
      expect(container.querySelectorAll('thead th')).toHaveLength(4);
    });

    it('renders rows x columns body cells', () => {
      const { container } = render(<TableSkeleton rows={3} columns={4} />);
      expect(container.querySelectorAll('tbody td')).toHaveLength(12);
    });

    it('forwards the variant prop to child Skeleton elements', () => {
      const { container } = render(<TableSkeleton variant="shimmer" />);
      expectShimmer(container);
    });
  });

  describe('TableRowSkeleton', () => {
    it('renders a single hidden row by default', () => {
      const { container } = renderRows(<TableRowSkeleton />);
      const rows = container.querySelectorAll('tr');
      expect(rows).toHaveLength(1);
      expect(rows[0]).toHaveAttribute('aria-hidden', 'true');
    });

    it('renders the expected number of rows based on count', () => {
      const { container } = renderRows(<TableRowSkeleton count={3} columns={2} />);
      expect(container.querySelectorAll('tr')).toHaveLength(3);
    });

    it('renders the expected number of cells based on columns', () => {
      const { container } = renderRows(<TableRowSkeleton count={2} columns={5} />);
      expect(container.querySelectorAll('td')).toHaveLength(10);
    });

    it('pads extra columns beyond the shipments layout', () => {
      const { container } = renderRows(<TableRowSkeleton columns={10} />);
      expect(container.querySelectorAll('td')).toHaveLength(10);
    });
  });

  describe('ShipmentsTableSkeleton', () => {
    it('renders a busy table labelled for assistive technology', () => {
      render(<ShipmentsTableSkeleton />);
      const table = screen.getByRole('table', { name: 'Loading shipments' });
      expect(table).toHaveAttribute('aria-busy', 'true');
    });

    it('renders the real shipments column headers', () => {
      render(<ShipmentsTableSkeleton />);
      ['Shipment ID', 'Origin', 'Destination', 'Status', 'Priority', 'Created Date', 'Actions'].forEach(
        (header) => expect(screen.getByText(header)).toBeInTheDocument(),
      );
    });

    it('renders 8 body rows by default and honors count', () => {
      const { container, unmount } = render(<ShipmentsTableSkeleton />);
      expect(container.querySelectorAll('tbody tr')).toHaveLength(8);
      unmount();
      const { container: c2 } = render(<ShipmentsTableSkeleton count={4} />);
      expect(c2.querySelectorAll('tbody tr')).toHaveLength(4);
    });
  });

  describe('ProfileSkeleton', () => {
    it('renders a single row by default', () => {
      const { container } = render(<ProfileSkeleton />);
      expect(topLevel(container)).toHaveLength(1);
    });

    it('renders the number of rows specified by count', () => {
      const { container } = render(<ProfileSkeleton count={2} />);
      expect(topLevel(container)).toHaveLength(2);
    });
  });

  describe('ShipmentCardSkeleton', () => {
    it('renders a single card by default', () => {
      const { container } = render(<ShipmentCardSkeleton />);
      expect(topLevel(container)).toHaveLength(1);
    });

    it('renders the number of cards specified by count', () => {
      const { container } = render(<ShipmentCardSkeleton count={2} />);
      expect(topLevel(container)).toHaveLength(2);
    });
  });

  describe('DashboardWidgetSkeleton', () => {
    it('renders a single widget by default', () => {
      const { container } = render(<DashboardWidgetSkeleton />);
      expect(topLevel(container)).toHaveLength(1);
    });

    it('renders the number of widgets specified by count', () => {
      const { container } = render(<DashboardWidgetSkeleton count={2} />);
      expect(topLevel(container)).toHaveLength(2);
    });
  });
});
