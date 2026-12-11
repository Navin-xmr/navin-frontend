import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import PasswordStrengthMeter from './PasswordStrengthMeter';

const EMPTY_SEGMENT_CLASS = 'bg-[rgba(255,255,255,0.1)]';

const getSegments = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLDivElement>('div.h-1\\.5'));

// Each case meets a known number of the four rules
// (length >= 8, uppercase, number, special character).
const BANDS = [
  { band: 'weak', password: 'abc', label: 'Weak', filled: 1, color: 'bg-red-500' },
  { band: 'fair', password: 'Abcdefgh', label: 'Fair', filled: 2, color: 'bg-orange-400' },
  { band: 'good', password: 'Abcdefgh1', label: 'Good', filled: 3, color: 'bg-yellow-400' },
  { band: 'strong', password: 'Abcdefgh1!@#', label: 'Strong', filled: 4, color: 'bg-green-400' },
];

describe('PasswordStrengthMeter', () => {
  it('renders nothing for an empty password', () => {
    const { container } = render(<PasswordStrengthMeter password="" />);
    expect(container).toBeEmptyDOMElement();
  });

  it.each(BANDS)('renders the $band strength band correctly', ({ password, label, filled, color }) => {
    const { container } = render(<PasswordStrengthMeter password={password} />);

    expect(screen.getByText(label)).toBeInTheDocument();

    const segments = getSegments(container);
    expect(segments).toHaveLength(4);
    segments.forEach((segment, i) => {
      if (i < filled) {
        expect(segment).toHaveClass(color);
      } else {
        expect(segment).toHaveClass(EMPTY_SEGMENT_CLASS);
      }
    });
  });

  it('renders unmet criteria items with the "Add ..." prefix', () => {
    render(<PasswordStrengthMeter password="abc" />);

    const items = screen.getAllByRole('listitem').map((li) => li.textContent);
    expect(items).toEqual([
      'Add at least 8 characters',
      'Add an uppercase letter',
      'Add a number',
      'Add a special character',
    ]);
  });

  it('lists only the criteria still unmet and hides the list once all are met', () => {
    const { rerender } = render(<PasswordStrengthMeter password="Abcdefgh1" />);
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual([
      'Add a special character',
    ]);

    rerender(<PasswordStrengthMeter password="Abcdefgh1!" />);
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });
});
