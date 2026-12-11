import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TwoFactorSetup from './TwoFactorSetup';

vi.mock('@services/api/client', () => ({
  apiClient: {
    post: vi.fn(),
    delete: vi.fn(),
    get: vi.fn(),
  },
}));

const mockAddToast = vi.fn();
vi.mock('@context/ToastContext', () => ({
  useToast: () => ({ addToast: mockAddToast }),
}));

import { apiClient } from '@services/api/client';

const mockedPost = vi.mocked(apiClient.post);
const mockedDelete = vi.mocked(apiClient.delete);

const QR_CODE_URL = 'data:image/png;base64,qrcode';
const BACKUP_CODES = ['ABCD-1234', 'EFGH-5678', 'IJKL-9012'];

// The API client returns axios responses wrapping the backend's { data } envelope.
const setupResponse = () => ({ data: { data: { qrCodeUrl: QR_CODE_URL } } });
const verifyResponse = (codes = BACKUP_CODES) => ({ data: { data: { backupCodes: codes } } });

async function startSetup() {
  fireEvent.click(screen.getByRole('button', { name: /enable 2fa/i }));
  return screen.findByLabelText(/verification code/i);
}

async function verifyWith(code: string) {
  const codeInput = await startSetup();
  fireEvent.change(codeInput, { target: { value: code } });
  fireEvent.click(screen.getByRole('button', { name: /^verify$/i }));
}

/** Walks the full setup flow so the component reaches its "2FA active" state. */
async function completeSetup() {
  mockedPost.mockResolvedValueOnce(setupResponse());
  mockedPost.mockResolvedValueOnce(verifyResponse());
  await verifyWith('123456');
  await screen.findByText(BACKUP_CODES[0]);
  fireEvent.click(screen.getByRole('button', { name: /i've saved my backup codes/i }));
  await screen.findByText(/2fa is active on your account/i);
}

describe('TwoFactorSetup', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the disabled state with an Enable 2FA button', () => {
    render(<TwoFactorSetup />);

    expect(screen.getByRole('button', { name: /enable 2fa/i })).toBeInTheDocument();
    expect(screen.getByText('Disabled')).toBeInTheDocument();
    expect(screen.queryByAltText(/qr code/i)).not.toBeInTheDocument();
  });

  it('calls POST /auth/2fa/setup and renders the QR code when Enable is clicked', async () => {
    mockedPost.mockResolvedValueOnce(setupResponse());

    render(<TwoFactorSetup />);

    fireEvent.click(screen.getByRole('button', { name: /enable 2fa/i }));

    await waitFor(() => {
      expect(mockedPost).toHaveBeenCalledWith('/auth/2fa/setup');
    });

    const qrImage = await screen.findByAltText(/qr code/i);
    expect(qrImage).toHaveAttribute('src', QR_CODE_URL);
  });

  it('enables Verify only for a 6-digit code and calls POST /auth/2fa/verify', async () => {
    mockedPost.mockResolvedValueOnce(setupResponse());
    mockedPost.mockResolvedValueOnce(verifyResponse());

    render(<TwoFactorSetup />);

    const codeInput = await startSetup();
    const verifyButton = screen.getByRole('button', { name: /^verify$/i });

    expect(verifyButton).toBeDisabled();

    fireEvent.change(codeInput, { target: { value: '12345' } });
    expect(verifyButton).toBeDisabled();

    fireEvent.change(codeInput, { target: { value: '123456' } });
    expect(verifyButton).toBeEnabled();

    fireEvent.click(verifyButton);

    await waitFor(() => {
      expect(mockedPost).toHaveBeenCalledWith('/auth/2fa/verify', { code: '123456' });
    });

    for (const code of BACKUP_CODES) {
      expect(await screen.findByText(code)).toBeInTheDocument();
    }
    expect(mockAddToast).toHaveBeenCalledWith('Two-factor authentication verified.', 'success');
  });

  it('strips non-digits from the verification code', async () => {
    mockedPost.mockResolvedValueOnce(setupResponse());

    render(<TwoFactorSetup />);

    const codeInput = await startSetup();
    fireEvent.change(codeInput, { target: { value: '12a3b4' } });

    expect(codeInput).toHaveValue('1234');
  });

  it('shows the Enabled state after acknowledging backup codes', async () => {
    render(<TwoFactorSetup />);

    await completeSetup();

    expect(screen.getByText('Enabled')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /disable 2fa/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /regenerate backup codes/i })).toBeInTheDocument();
  });

  it('copies backup codes to the clipboard', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });

    mockedPost.mockResolvedValueOnce(setupResponse());
    mockedPost.mockResolvedValueOnce(verifyResponse());

    render(<TwoFactorSetup />);

    await verifyWith('123456');
    await screen.findByText(BACKUP_CODES[0]);

    fireEvent.click(screen.getByRole('button', { name: /copy/i }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(BACKUP_CODES.join('\n'));
    });
    expect(mockAddToast).toHaveBeenCalledWith('Backup codes copied to clipboard', 'success');
    expect(await screen.findByRole('button', { name: /copied!/i })).toBeInTheDocument();
  });

  it('downloads backup codes as a file', async () => {
    const createObjectURL = vi.fn().mockReturnValue('blob:mock');
    const revokeObjectURL = vi.fn();
    Object.assign(URL, { createObjectURL, revokeObjectURL });

    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});

    mockedPost.mockResolvedValueOnce(setupResponse());
    mockedPost.mockResolvedValueOnce(verifyResponse());

    render(<TwoFactorSetup />);

    await verifyWith('123456');
    await screen.findByText(BACKUP_CODES[0]);

    fireEvent.click(screen.getByRole('button', { name: /download/i }));

    expect(createObjectURL).toHaveBeenCalled();
    expect(clickSpy).toHaveBeenCalled();
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock');
  });

  it('regenerates backup codes via POST /auth/2fa/backup-codes/regenerate', async () => {
    const newCodes = ['WXYZ-0000', 'QRST-1111'];

    render(<TwoFactorSetup />);
    await completeSetup();

    mockedPost.mockResolvedValueOnce(verifyResponse(newCodes));

    fireEvent.click(screen.getByRole('button', { name: /regenerate backup codes/i }));

    await waitFor(() => {
      expect(mockedPost).toHaveBeenCalledWith('/auth/2fa/backup-codes/regenerate');
    });

    for (const code of newCodes) {
      expect(await screen.findByText(code)).toBeInTheDocument();
    }
  });

  it('opens the disable modal and calls DELETE /auth/2fa with the password', async () => {
    const user = userEvent.setup();

    render(<TwoFactorSetup />);
    await completeSetup();

    mockedDelete.mockResolvedValueOnce({ data: { success: true } });

    fireEvent.click(screen.getByRole('button', { name: /disable 2fa/i }));

    const dialog = await screen.findByRole('dialog');
    const confirmButton = within(dialog).getByRole('button', { name: /^disable 2fa$/i });
    expect(confirmButton).toBeDisabled();

    await user.type(within(dialog).getByLabelText(/password/i), 'my-secret-password');
    expect(confirmButton).toBeEnabled();

    fireEvent.click(confirmButton);

    await waitFor(() => {
      expect(mockedDelete).toHaveBeenCalledWith('/auth/2fa', {
        data: { password: 'my-secret-password' },
      });
    });

    expect(await screen.findByRole('button', { name: /enable 2fa/i })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('closes the disable modal on Cancel without calling the API', async () => {
    render(<TwoFactorSetup />);
    await completeSetup();

    fireEvent.click(screen.getByRole('button', { name: /disable 2fa/i }));
    const dialog = await screen.findByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: /cancel/i }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(mockedDelete).not.toHaveBeenCalled();
  });

  it('shows an error message and toast when setup fails', async () => {
    mockedPost.mockRejectedValueOnce(new Error('Network error'));

    render(<TwoFactorSetup />);

    fireEvent.click(screen.getByRole('button', { name: /enable 2fa/i }));

    const message = 'Could not start 2FA setup. Please try again.';
    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(mockAddToast).toHaveBeenCalledWith(message, 'error');
  });

  it('shows an error message and toast when verification fails', async () => {
    mockedPost.mockResolvedValueOnce(setupResponse());
    mockedPost.mockRejectedValueOnce(new Error('Invalid code'));

    render(<TwoFactorSetup />);

    await verifyWith('000000');

    const message = 'Invalid code. Please try again.';
    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(mockAddToast).toHaveBeenCalledWith(message, 'error');
  });

  it('shows an error message when disabling fails and keeps 2FA active', async () => {
    const user = userEvent.setup();

    render(<TwoFactorSetup />);
    await completeSetup();

    mockedDelete.mockRejectedValueOnce(new Error('Incorrect password'));

    fireEvent.click(screen.getByRole('button', { name: /disable 2fa/i }));

    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByLabelText(/password/i), 'wrong-password');
    fireEvent.click(within(dialog).getByRole('button', { name: /^disable 2fa$/i }));

    expect(await screen.findByText('Could not disable 2FA. Check your password.')).toBeInTheDocument();
    expect(screen.getByText('Enabled')).toBeInTheDocument();
  });
});
