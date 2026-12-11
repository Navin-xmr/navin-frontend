import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import SaveTemplateModal from './SaveTemplateModal';

function renderModal(onSave = vi.fn().mockResolvedValue(undefined), onClose = vi.fn()) {
  render(<SaveTemplateModal isOpen onClose={onClose} onSave={onSave} />);
  return { onSave, onClose };
}

describe('SaveTemplateModal', () => {
  it('renders nothing when closed', () => {
    render(<SaveTemplateModal isOpen={false} onClose={vi.fn()} onSave={vi.fn()} />);

    expect(screen.queryByText('Save as Template')).not.toBeInTheDocument();
  });

  it('shows a validation error when the name is empty', async () => {
    const { onSave } = renderModal();

    await userEvent.type(screen.getByLabelText('Template name'), '   ');
    await userEvent.click(screen.getByRole('button', { name: 'Save Template' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Template name is required.');
    expect(onSave).not.toHaveBeenCalled();
  });

  it('clears the validation error once the user types', async () => {
    renderModal();

    await userEvent.click(screen.getByRole('button', { name: 'Save Template' }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Template name'), 'A');

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('saves the trimmed template name and closes the modal', async () => {
    const { onSave, onClose } = renderModal();

    await userEvent.type(screen.getByLabelText('Template name'), '  My Template  ');
    await userEvent.click(screen.getByRole('button', { name: 'Save Template' }));

    await waitFor(() => expect(onSave).toHaveBeenCalledWith('My Template'));
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });

  it('shows the error message when saving fails and keeps the modal open', async () => {
    const { onClose } = renderModal(vi.fn().mockRejectedValue(new Error('network error')));

    await userEvent.type(screen.getByLabelText('Template name'), 'My Template');
    await userEvent.click(screen.getByRole('button', { name: 'Save Template' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('network error');
    expect(onClose).not.toHaveBeenCalled();
  });

  it('falls back to a generic message when saving rejects with a non-Error', async () => {
    renderModal(vi.fn().mockRejectedValue('boom'));

    await userEvent.type(screen.getByLabelText('Template name'), 'My Template');
    await userEvent.click(screen.getByRole('button', { name: 'Save Template' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to save template.');
  });

  it('calls onClose when Cancel is clicked', async () => {
    const { onClose, onSave } = renderModal();

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onSave).not.toHaveBeenCalled();
  });
});
