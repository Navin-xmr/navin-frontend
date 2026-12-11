import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import RouteShipmentsModal from './RouteShipmentsModal';
import type { RouteCostData } from './types';

const route: RouteCostData = {
  route: 'Lagos → Accra',
  origin: 'Lagos',
  destination: 'Accra',
  base: 1000,
  fuel: 200,
  customs: 100,
  insurance: 100,
  revenue: 2000,
  shipments: [
    { id: 's1', trackingNumber: 'TRK-001', cost: 600, revenue: 900 },
    { id: 's2', trackingNumber: 'TRK-002', cost: 800, revenue: 1100 },
  ],
};

describe('RouteShipmentsModal', () => {
  it('renders nothing when no route is selected', () => {
    render(<RouteShipmentsModal route={null} onClose={vi.fn()} />);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('lists shipments for the route with their cost and revenue', () => {
    render(<RouteShipmentsModal route={route} onClose={vi.fn()} />);

    expect(screen.getByText('Shipments on Lagos → Accra')).toBeInTheDocument();
    expect(screen.getByText('TRK-001')).toBeInTheDocument();
    expect(screen.getByText('TRK-002')).toBeInTheDocument();
    expect(screen.getByText('$600')).toBeInTheDocument();
    expect(screen.getByText('$1,100')).toBeInTheDocument();
  });

  it('summarises the route total cost, revenue and margin', () => {
    render(<RouteShipmentsModal route={route} onClose={vi.fn()} />);

    expect(screen.getByText('$1,400')).toBeInTheDocument();
    expect(screen.getByText('$2,000')).toBeInTheDocument();
    expect(screen.getByText('30.0%')).toBeInTheDocument();
  });

  it('calls onClose when the modal is closed', () => {
    const onClose = vi.fn();
    render(<RouteShipmentsModal route={route} onClose={onClose} />);

    fireEvent.click(screen.getByRole('button', { name: /close modal/i }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
