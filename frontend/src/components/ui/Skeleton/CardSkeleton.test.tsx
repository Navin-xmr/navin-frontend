import { render } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import CardSkeleton from './CardSkeleton';

// CardSkeleton renders a fragment, so each card is a top-level child of the container.
const getCards = (container: HTMLElement) => Array.from(container.children);

describe('CardSkeleton', () => {
  it('renders a single card by default', () => {
    const { container } = render(<CardSkeleton />);
    expect(getCards(container)).toHaveLength(1);
  });

  it('renders multiple cards when count prop is provided', () => {
    const { container } = render(<CardSkeleton count={3} />);
    expect(getCards(container)).toHaveLength(3);
  });

  it('propagates the variant prop to every skeleton in each card', () => {
    const { container } = render(<CardSkeleton count={2} variant="shimmer" />);
    const cards = getCards(container);
    expect(cards).toHaveLength(2);
    cards.forEach((card) => {
      const blocks = card.querySelectorAll('[aria-hidden="true"]');
      expect(blocks).toHaveLength(5);
      blocks.forEach((block) => {
        expect(block).not.toHaveClass('animate-pulse');
        expect(block.querySelector('.animate-shimmer')).not.toBeNull();
      });
    });
  });

  it('uses the pulse variant by default', () => {
    const { container } = render(<CardSkeleton />);
    container.querySelectorAll('[aria-hidden="true"]').forEach((block) => {
      expect(block).toHaveClass('animate-pulse');
    });
  });

  it('applies the expected wrapper classes', () => {
    const { container } = render(<CardSkeleton />);
    const wrapper = container.firstElementChild;
    expect(wrapper).not.toBeNull();
    expect(wrapper).toHaveClass('w-full', 'rounded-xl', 'border', 'p-5');
  });
});
