import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import DashboardWidgetSkeleton from './DashboardWidgetSkeleton';

const getWidgets = (container: HTMLElement) => Array.from(container.children);

describe('DashboardWidgetSkeleton', () => {
  it('renders a single widget by default', () => {
    const { container } = render(<DashboardWidgetSkeleton />);
    expect(getWidgets(container)).toHaveLength(1);
  });

  it('renders multiple widgets when count is provided', () => {
    const { container } = render(<DashboardWidgetSkeleton count={3} />);
    expect(getWidgets(container)).toHaveLength(3);
  });

  it('applies the expected wrapper classes', () => {
    const { container } = render(<DashboardWidgetSkeleton />);
    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper).toHaveClass('rounded-2xl', 'border', 'overflow-hidden');
  });

  it('renders a header (icon, title, three toggles) and a chart placeholder per widget', () => {
    const { container } = render(<DashboardWidgetSkeleton />);
    const blocks = container.querySelectorAll('[aria-hidden="true"]');
    // 1 icon + 1 title + 3 range toggles + 1 chart area
    expect(blocks).toHaveLength(6);
    const chart = blocks[blocks.length - 1] as HTMLElement;
    expect(chart.style.width).toBe('100%');
    expect(chart.style.height).toBe('100%');
  });

  it('renders the expected number of widgets for a custom count', () => {
    const { container } = render(<DashboardWidgetSkeleton count={5} />);
    expect(getWidgets(container)).toHaveLength(5);
  });
});
