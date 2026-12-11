import type React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import ExportDropdown, { type ExportFormat } from './ExportDropdown';

// The trigger's accessible name is always "<label> options"; its visible text
// switches between the label and the export status.
const getTrigger = (label = 'Export') => screen.getByRole('button', { name: `${label} options` });

describe('ExportDropdown', () => {
  let onExport: ReturnType<typeof vi.fn<(format: ExportFormat) => Promise<void>>>;

  beforeEach(() => {
    onExport = vi.fn<(format: ExportFormat) => Promise<void>>().mockResolvedValue(undefined);
  });

  const renderDropdown = (props: Partial<React.ComponentProps<typeof ExportDropdown>> = {}) =>
    render(<ExportDropdown onExport={onExport} {...props} />);

  describe('rendering', () => {
    it('renders with the default label', () => {
      renderDropdown();
      expect(getTrigger()).toHaveTextContent('Export');
    });

    it('renders a custom label when provided', () => {
      renderDropdown({ label: 'Download' });
      expect(getTrigger('Download')).toHaveTextContent('Download');
    });

    it('sets aria-haspopup and aria-expanded on the trigger', () => {
      renderDropdown();
      const trigger = getTrigger();
      expect(trigger).toHaveAttribute('aria-haspopup', 'listbox');
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });

    it('does not render the menu initially', () => {
      renderDropdown();
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });
  });

  describe('opening the menu', () => {
    it('opens the menu on trigger click and updates aria-expanded', async () => {
      const user = userEvent.setup();
      renderDropdown();
      const trigger = getTrigger();

      await user.click(trigger);

      expect(trigger).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByRole('listbox', { name: 'Export format' })).toBeInTheDocument();
    });

    it('lists the three default formats', async () => {
      const user = userEvent.setup();
      renderDropdown();
      await user.click(getTrigger());

      expect(screen.getAllByRole('option')).toHaveLength(3);
      expect(screen.getByRole('option', { name: /csv/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /json/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /print\s*\/\s*pdf/i })).toBeInTheDocument();
    });

    it('closes the menu when the trigger is clicked again', async () => {
      const user = userEvent.setup();
      renderDropdown();
      const trigger = getTrigger();

      await user.click(trigger);
      expect(screen.getByRole('listbox')).toBeInTheDocument();

      await user.click(trigger);
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });

    it('closes the menu on mousedown outside the dropdown', async () => {
      const user = userEvent.setup();
      render(
        <div>
          <ExportDropdown onExport={onExport} />
          <div data-testid="outside">outside</div>
        </div>,
      );
      const trigger = getTrigger();
      await user.click(trigger);
      expect(screen.getByRole('listbox')).toBeInTheDocument();

      fireEvent.mouseDown(screen.getByTestId('outside'));

      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });
  });

  describe('export callbacks', () => {
    it.each([
      ['csv', /csv/i],
      ['json', /json/i],
      ['print', /print/i],
    ] as const)('invokes onExport with "%s" when that option is clicked', async (format, name) => {
      const user = userEvent.setup();
      renderDropdown();
      await user.click(getTrigger());
      await user.click(screen.getByRole('option', { name }));

      expect(onExport).toHaveBeenCalledTimes(1);
      expect(onExport).toHaveBeenCalledWith(format);
    });

    it('closes the menu after an option is selected', async () => {
      const user = userEvent.setup();
      renderDropdown();
      const trigger = getTrigger();
      await user.click(trigger);
      await user.click(screen.getByRole('option', { name: /csv/i }));

      await waitFor(() => {
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      });
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });

    it('only renders the provided subset of formats', async () => {
      const user = userEvent.setup();
      renderDropdown({ formats: ['csv', 'json'] });
      await user.click(getTrigger());

      expect(screen.getAllByRole('option')).toHaveLength(2);
      expect(screen.getByRole('option', { name: /csv/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /json/i })).toBeInTheDocument();
      expect(screen.queryByRole('option', { name: /print/i })).not.toBeInTheDocument();
    });
  });

  describe('keyboard interactions', () => {
    it('closes the menu on Escape', async () => {
      const user = userEvent.setup();
      renderDropdown();
      const trigger = getTrigger();

      await user.click(trigger);
      expect(screen.getByRole('listbox')).toBeInTheDocument();

      await user.keyboard('{Escape}');

      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });

    it('activates an option with Enter', async () => {
      const user = userEvent.setup();
      renderDropdown();
      await user.click(getTrigger());

      screen.getByRole('option', { name: /csv/i }).focus();
      await user.keyboard('{Enter}');

      expect(onExport).toHaveBeenCalledWith('csv');
    });

    it('activates an option with Space', async () => {
      const user = userEvent.setup();
      renderDropdown();
      await user.click(getTrigger());

      screen.getByRole('option', { name: /json/i }).focus();
      await user.keyboard(' ');

      expect(onExport).toHaveBeenCalledWith('json');
    });
  });

  describe('disabled and loading states', () => {
    it('does not open the menu when disabled', async () => {
      const user = userEvent.setup();
      renderDropdown({ disabled: true });
      const trigger = getTrigger();

      expect(trigger).toBeDisabled();
      await user.click(trigger);

      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });

    it('does not open the menu when loading and shows the exporting text', async () => {
      const user = userEvent.setup();
      renderDropdown({ isLoading: true });
      const trigger = getTrigger();

      expect(trigger).toBeDisabled();
      expect(trigger).toHaveTextContent('Exporting…');
      await user.click(trigger);

      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });
  });

  describe('positioning', () => {
    it('opens above the trigger when dropUp is true', async () => {
      const user = userEvent.setup();
      renderDropdown({ dropUp: true });
      await user.click(getTrigger());

      const listbox = screen.getByRole('listbox');
      expect(listbox).toHaveClass('bottom-full', 'mb-1');
      expect(listbox).not.toHaveClass('mt-1');
    });

    it('opens below the trigger by default', async () => {
      const user = userEvent.setup();
      renderDropdown();
      await user.click(getTrigger());

      const listbox = screen.getByRole('listbox');
      expect(listbox).toHaveClass('mt-1');
      expect(listbox).not.toHaveClass('bottom-full');
    });
  });

  describe('export status feedback', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.runOnlyPendingTimers();
      vi.useRealTimers();
    });

    const flush = () =>
      act(async () => {
        await Promise.resolve();
        await Promise.resolve();
      });

    it("shows 'Failed' on the button when onExport returns a rejected promise", async () => {
      onExport.mockRejectedValue(new Error('boom'));
      renderDropdown();

      fireEvent.click(getTrigger());
      fireEvent.click(screen.getByRole('option', { name: /csv/i }));
      await flush();

      expect(getTrigger()).toHaveTextContent('Failed');
      expect(getTrigger()).toHaveClass('text-red-400');
    });

    it("shows 'Exported!' when onExport resolves, then resets after 2500ms", async () => {
      renderDropdown();

      fireEvent.click(getTrigger());
      fireEvent.click(screen.getByRole('option', { name: /json/i }));
      await flush();

      expect(getTrigger()).toHaveTextContent('Exported!');

      act(() => {
        vi.advanceTimersByTime(2499);
      });
      expect(getTrigger()).toHaveTextContent('Exported!');

      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(getTrigger()).toHaveTextContent('Export');
      expect(getTrigger()).not.toHaveTextContent('Exported!');
    });
  });
});
