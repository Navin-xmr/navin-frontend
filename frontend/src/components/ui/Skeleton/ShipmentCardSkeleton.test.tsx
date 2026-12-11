import { render } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import ShipmentCardSkeleton from './ShipmentCardSkeleton';

const getCards = (container: HTMLElement) => Array.from(container.children);

describe('ShipmentCardSkeleton', () => {
  it('renders a single card by default', () => {
    const { container } = render(<ShipmentCardSkeleton />);
    expect(getCards(container)).toHaveLength(1);
  });

  it('renders the specified number of cards when count prop is provided', () => {
    const { container } = render(<ShipmentCardSkeleton count={3} />);
    expect(getCards(container)).toHaveLength(3);
  });

  it('applies the expected wrapper classes', () => {
    const { container } = render(<ShipmentCardSkeleton />);
    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper).toHaveClass('w-full', 'rounded-lg', 'border', 'p-3');
  });

  it('renders pulsing placeholders and the route arrow', () => {
    const { container } = render(<ShipmentCardSkeleton />);
    const blocks = container.querySelectorAll('[aria-hidden="true"]');
    expect(blocks).toHaveLength(6);
    blocks.forEach((block) => expect(block).toHaveClass('animate-pulse'));
    expect(container).toHaveTextContent('→');
  });
});
