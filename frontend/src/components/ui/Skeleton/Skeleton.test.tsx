import { render } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Skeleton, { type SkeletonProps } from './Skeleton';

const renderSkeleton = (props: SkeletonProps = {}) => {
  const { container, unmount } = render(<Skeleton {...props} />);
  return { el: container.firstChild as HTMLElement, unmount };
};

describe('Skeleton', () => {
  it('renders a div hidden from assistive technology', () => {
    const { el } = renderSkeleton();
    expect(el).toBeInTheDocument();
    expect(el.tagName).toBe('DIV');
    expect(el).toHaveAttribute('aria-hidden', 'true');
  });

  it('applies default pulse, background and rounded-md classes', () => {
    const { el } = renderSkeleton();
    expect(el).toHaveClass('animate-pulse');
    expect(el).toHaveClass('bg-[#1e293b]');
    expect(el).toHaveClass('rounded-md');
  });

  it('merges a custom className with the defaults', () => {
    const { el } = renderSkeleton({ className: 'custom-class' });
    expect(el).toHaveClass('custom-class');
    expect(el).toHaveClass('animate-pulse');
  });

  it('applies numeric width and height as pixels', () => {
    const { el } = renderSkeleton({ width: 100, height: 50 });
    expect(el.style.width).toBe('100px');
    expect(el.style.height).toBe('50px');
  });

  it('applies string width and height as given', () => {
    const { el } = renderSkeleton({ width: '50%', height: '2rem' });
    expect(el.style.width).toBe('50%');
    expect(el.style.height).toBe('2rem');
  });

  it('applies each rounded value and only that one', () => {
    const cases = [
      ['none', 'rounded-none'],
      ['sm', 'rounded-sm'],
      ['md', 'rounded-md'],
      ['lg', 'rounded-lg'],
      ['full', 'rounded-full'],
    ] as const;

    cases.forEach(([rounded, expected]) => {
      const { el, unmount } = renderSkeleton({ rounded });
      expect(el).toHaveClass(expected);
      cases
        .filter(([, other]) => other !== expected)
        .forEach(([, other]) => expect(el).not.toHaveClass(other));
      unmount();
    });
  });

  it('renders a shimmer overlay instead of pulsing for the shimmer variant', () => {
    const { el } = renderSkeleton({ variant: 'shimmer' });
    expect(el).not.toHaveClass('animate-pulse');
    expect(el).toHaveClass('relative', 'overflow-hidden');
    const overlay = el.querySelector('.animate-shimmer');
    expect(overlay).toBeInTheDocument();
    expect(overlay?.tagName).toBe('DIV');
  });

  it('renders no overlay for the pulse variant', () => {
    const { el } = renderSkeleton();
    expect(el.childElementCount).toBe(0);
  });
});
