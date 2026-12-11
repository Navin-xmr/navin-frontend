import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import ChipGroup from './ChipGroup';

const options = [
  { value: 'a', label: 'Option A' },
  { value: 'b', label: 'Option B' },
  { value: 'c', label: 'Option C' },
];

const chip = (name: string) => screen.getByRole('checkbox', { name });

describe('ChipGroup', () => {
  it('renders all options as chips', () => {
    render(<ChipGroup options={options} selected={[]} onChange={vi.fn()} />);
    expect(chip('Option A')).toBeInTheDocument();
    expect(chip('Option B')).toBeInTheDocument();
    expect(chip('Option C')).toBeInTheDocument();
  });

  it('renders with group role and aria-label', () => {
    render(<ChipGroup options={options} selected={[]} onChange={vi.fn()} aria-label="My group" />);
    expect(screen.getByRole('group', { name: 'My group' })).toBeInTheDocument();
  });

  it('defaults the group label to "Filter chips"', () => {
    render(<ChipGroup options={options} selected={[]} onChange={vi.fn()} />);
    expect(screen.getByRole('group', { name: 'Filter chips' })).toBeInTheDocument();
  });

  it('toggles selection in multiSelect mode via onChange', () => {
    const onChange = vi.fn();
    render(<ChipGroup options={options} multiSelect selected={['a']} onChange={onChange} />);

    fireEvent.click(chip('Option B'));
    expect(onChange).toHaveBeenCalledWith(['a', 'b']);

    onChange.mockClear();
    fireEvent.click(chip('Option A'));
    expect(onChange).toHaveBeenCalledWith([]);
  });

  it('replaces selection in single-select mode and clears when clicking selected', () => {
    const onChange = vi.fn();
    render(<ChipGroup options={options} multiSelect={false} selected={['a']} onChange={onChange} />);

    fireEvent.click(chip('Option B'));
    expect(onChange).toHaveBeenCalledWith(['b']);

    onChange.mockClear();
    fireEvent.click(chip('Option A'));
    expect(onChange).toHaveBeenCalledWith([]);
  });

  it('reflects controlled selected prop via aria-checked', () => {
    render(<ChipGroup options={options} selected={['a', 'c']} onChange={vi.fn()} />);
    expect(chip('Option A')).toHaveAttribute('aria-checked', 'true');
    expect(chip('Option B')).toHaveAttribute('aria-checked', 'false');
    expect(chip('Option C')).toHaveAttribute('aria-checked', 'true');
  });

  it('propagates size and defaultVariant to chips', () => {
    render(
      <ChipGroup options={options} selected={[]} onChange={vi.fn()} size="sm" defaultVariant="success" />
    );
    const a = chip('Option A');
    expect(a).toHaveClass('text-xs');
    expect(a).toHaveClass('bg-accent-green/10');
  });

  it('allows per-option variant override', () => {
    render(
      <ChipGroup
        options={[
          { value: 'a', label: 'Option A' },
          { value: 'b', label: 'Option B', variant: 'danger' },
        ]}
        selected={[]}
        onChange={vi.fn()}
        defaultVariant="success"
      />
    );
    expect(chip('Option A')).toHaveClass('bg-accent-green/10');
    expect(chip('Option B')).toHaveClass('bg-accent-red/10');
  });

  it('applies className to the group', () => {
    render(<ChipGroup options={options} selected={[]} onChange={vi.fn()} className="custom-class" />);
    expect(screen.getByRole('group')).toHaveClass('custom-class');
  });
});
