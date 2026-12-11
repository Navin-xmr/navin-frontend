import { fireEvent, render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import StatCard, { type StatCardProps } from './StatCard';

const baseProps: StatCardProps = {
  label: 'Total Shipments',
  value: '1,234',
  trend: '+5%',
  trendType: 'up',
  icon: <span data-testid="stat-icon" />,
};

function renderCard(overrides: Partial<StatCardProps> = {}) {
  return render(<StatCard {...baseProps} {...overrides} />);
}

describe('StatCard', () => {
  it('renders the label, value and icon', () => {
    renderCard();

    expect(screen.getByText('Total Shipments')).toBeInTheDocument();
    expect(screen.getByText('1,234')).toBeInTheDocument();
    expect(screen.getByTestId('stat-icon')).toBeInTheDocument();
  });

  it('renders an up trend with an up arrow in the positive colour', () => {
    const { container } = renderCard({ trend: '+5%', trendType: 'up' });

    const trend = screen.getByText('+5%');
    expect(trend).toHaveClass('text-accent-green');
    expect(container.querySelector('.lucide-arrow-up-right')).toBeInTheDocument();
    expect(container.querySelector('.lucide-arrow-down-right')).not.toBeInTheDocument();
  });

  it('renders a down trend with a down arrow in the negative colour', () => {
    const { container } = renderCard({ trend: '-2%', trendType: 'down' });

    expect(screen.getByText('-2%')).toHaveClass('text-accent-red');
    expect(container.querySelector('.lucide-arrow-down-right')).toBeInTheDocument();
    expect(container.querySelector('.lucide-arrow-up-right')).not.toBeInTheDocument();
  });

  it('renders a neutral trend without an arrow', () => {
    const { container } = renderCard({ trend: '0%', trendType: 'neutral' });

    expect(screen.getByText('0%')).toHaveClass('text-accent-blue');
    expect(container.querySelector('.lucide-arrow-up-right')).not.toBeInTheDocument();
    expect(container.querySelector('.lucide-arrow-down-right')).not.toBeInTheDocument();
  });

  it('is not interactive when onClick is omitted', () => {
    renderCard();

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('acts as a drill-down button when onClick is provided', () => {
    const onClick = vi.fn();
    renderCard({ onClick });

    const button = screen.getByRole('button', { name: 'Total Shipments: 1,234. View details' });
    expect(button).toHaveAttribute('tabindex', '0');

    fireEvent.click(button);
    fireEvent.keyDown(button, { key: 'Enter' });
    fireEvent.keyDown(button, { key: ' ' });
    fireEvent.keyDown(button, { key: 'a' });

    expect(onClick).toHaveBeenCalledTimes(3);
  });
});
