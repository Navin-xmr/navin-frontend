import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ProfileSkeleton from './ProfileSkeleton';

const getProfiles = (container: HTMLElement) => Array.from(container.children);

describe('ProfileSkeleton', () => {
  it('renders a single profile skeleton by default', () => {
    const { container } = render(<ProfileSkeleton />);
    expect(getProfiles(container)).toHaveLength(1);
  });

  it('renders multiple profile skeletons when count is provided', () => {
    const { container } = render(<ProfileSkeleton count={3} />);
    expect(getProfiles(container)).toHaveLength(3);
  });

  it('renders the expected structure with an avatar and two lines', () => {
    const { container } = render(<ProfileSkeleton />);
    const [profile] = getProfiles(container);

    const avatar = profile.firstElementChild as HTMLElement;
    expect(avatar).toHaveAttribute('aria-hidden', 'true');
    expect(avatar).toHaveClass('rounded-full');
    expect(avatar.style.width).toBe('40px');
    expect(avatar.style.height).toBe('40px');

    const lines = profile.querySelectorAll('.flex-col > [aria-hidden="true"]');
    expect(lines).toHaveLength(2);
  });
});
