import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import ProgressStepper from './ProgressStepper';

const steps = [
  { label: 'Account', description: 'Create your account' },
  { label: 'Profile', description: 'Set up your profile' },
  { label: 'Confirm', description: 'Confirm your details' },
];

// currentStep is 1-indexed, matching CompanyRegister's usage.
const getCircles = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLDivElement>('nav div.rounded-full'));
const getConnectors = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLDivElement>('nav div.h-px[aria-hidden="true"]'));

describe('ProgressStepper', () => {
  it('renders the active step with number, aria-current, active label class, and description', () => {
    const { container } = render(<ProgressStepper steps={steps} currentStep={2} />);

    expect(screen.getByRole('navigation', { name: 'Progress steps' })).toBeInTheDocument();

    const circles = getCircles(container);
    expect(circles).toHaveLength(steps.length);

    const activeCircle = circles[1];
    expect(activeCircle).toHaveAttribute('aria-current', 'step');
    expect(activeCircle.textContent).toBe('2');

    expect(screen.getByText('Profile')).toHaveClass('text-[#00DAC1]');

    expect(screen.getByText('Set up your profile')).toBeInTheDocument();
    expect(screen.queryByText('Create your account')).not.toBeInTheDocument();
    expect(screen.queryByText('Confirm your details')).not.toBeInTheDocument();
  });

  it('renders a completed step with a check icon, no aria-current, and completed label class', () => {
    const { container } = render(<ProgressStepper steps={steps} currentStep={2} />);

    const completedCircle = getCircles(container)[0];
    expect(completedCircle).not.toHaveAttribute('aria-current');
    expect(completedCircle.querySelector('svg')).toBeInTheDocument();
    expect(completedCircle.textContent).toBe('');

    expect(screen.getByText('Account')).toHaveClass('text-[#00DAC1]/70');
  });

  it('renders an upcoming step with number, no aria-current, and upcoming label class', () => {
    const { container } = render(<ProgressStepper steps={steps} currentStep={1} />);

    const upcomingCircle = getCircles(container)[2];
    expect(upcomingCircle).not.toHaveAttribute('aria-current');
    expect(upcomingCircle.textContent).toBe('3');

    expect(screen.getByText('Confirm')).toHaveClass('text-[rgba(255,255,255,0.3)]');
  });

  it('renders the correct number of connector lines and applies completed background class', () => {
    const { container } = render(<ProgressStepper steps={steps} currentStep={2} />);

    const connectors = getConnectors(container);
    expect(connectors).toHaveLength(steps.length - 1);

    expect(connectors[0]).toHaveClass('bg-[#00DAC1]');
    expect(connectors[1]).not.toHaveClass('bg-[#00DAC1]');
  });

  it('renders a nav landmark with the correct aria-label', () => {
    render(<ProgressStepper steps={steps} currentStep={1} />);
    expect(screen.getByRole('navigation', { name: 'Progress steps' })).toBeInTheDocument();
  });

  it('applies a custom className to the nav', () => {
    render(<ProgressStepper steps={steps} currentStep={1} className="custom-class" />);
    expect(screen.getByRole('navigation', { name: 'Progress steps' })).toHaveClass('custom-class');
  });

  it('renders no connector for a single step', () => {
    const { container } = render(
      <ProgressStepper steps={[{ label: 'Only', description: 'Only step' }]} currentStep={1} />,
    );
    expect(getConnectors(container)).toHaveLength(0);
  });

  it('marks all steps completed when currentStep is beyond the last step', () => {
    const { container } = render(<ProgressStepper steps={steps} currentStep={steps.length + 1} />);

    const circles = getCircles(container);
    expect(circles).toHaveLength(steps.length);
    circles.forEach((circle) => {
      expect(circle).not.toHaveAttribute('aria-current');
      expect(circle.querySelector('svg')).toBeInTheDocument();
    });

    getConnectors(container).forEach((connector) => {
      expect(connector).toHaveClass('bg-[#00DAC1]');
    });
  });
});
