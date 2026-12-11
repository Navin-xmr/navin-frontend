import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import PriorityBadge from './PriorityBadge';

// The label sits in an inner span; the Tag's styling lives on its parent.
const getTag = (label: string) => screen.getByText(label).parentElement as HTMLElement;

describe('PriorityBadge', () => {
  it('returns null when priority is undefined', () => {
    const { container } = render(<PriorityBadge priority={undefined} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders the correct label for each priority level', () => {
    const { rerender } = render(<PriorityBadge priority="URGENT" />);
    expect(screen.getByText('Urgent')).toBeInTheDocument();

    rerender(<PriorityBadge priority="STANDARD" />);
    expect(screen.getByText('Standard')).toBeInTheDocument();

    rerender(<PriorityBadge priority="ECONOMY" />);
    expect(screen.getByText('Economy')).toBeInTheDocument();
  });

  it('applies the danger variant for URGENT priority', () => {
    render(<PriorityBadge priority="URGENT" />);
    expect(getTag('Urgent')).toHaveClass('border-rose-500/40', 'text-rose-300');
  });

  it('applies the info variant for STANDARD priority', () => {
    render(<PriorityBadge priority="STANDARD" />);
    expect(getTag('Standard')).toHaveClass('border-sky-500/40', 'text-sky-300');
  });

  it('applies the neutral variant for ECONOMY priority', () => {
    render(<PriorityBadge priority="ECONOMY" />);
    expect(getTag('Economy')).toHaveClass('border-gray-500/30', 'text-gray-300');
  });

  it('renders a small tag with a status dot', () => {
    render(<PriorityBadge priority="URGENT" />);
    const tag = getTag('Urgent');
    expect(tag).toHaveClass('text-xs');
    expect(tag.querySelector('span[aria-hidden="true"]')).toHaveClass('bg-rose-400');
  });

  it('forwards the className prop to the Tag', () => {
    render(<PriorityBadge priority="URGENT" className="custom-class" />);
    expect(getTag('Urgent')).toHaveClass('custom-class');
  });

  it('does not set role or tabIndex when onClick is not provided', () => {
    render(<PriorityBadge priority="URGENT" />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    const wrapper = getTag('Urgent').parentElement as HTMLElement;
    expect(wrapper).not.toHaveAttribute('role');
    expect(wrapper).not.toHaveAttribute('tabindex');
    expect(wrapper).not.toHaveClass('cursor-pointer');
  });

  it('renders as a focusable button when onClick is provided', () => {
    render(<PriorityBadge priority="URGENT" onClick={() => {}} />);
    const badge = screen.getByRole('button');
    expect(badge).toHaveAttribute('tabindex', '0');
    expect(badge).toHaveClass('cursor-pointer');
    expect(badge).toHaveTextContent('Urgent');
  });

  it('invokes onClick on click, Enter and Space', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<PriorityBadge priority="URGENT" onClick={onClick} />);

    const badge = screen.getByRole('button');
    await user.click(badge);
    expect(onClick).toHaveBeenCalledTimes(1);

    await user.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(2);

    await user.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it('ignores other keys', () => {
    const onClick = vi.fn();
    render(<PriorityBadge priority="URGENT" onClick={onClick} />);
    fireEvent.keyDown(screen.getByRole('button'), { key: 'a' });
    expect(onClick).not.toHaveBeenCalled();
  });
});
