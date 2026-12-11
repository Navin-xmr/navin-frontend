import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import SessionTimeoutModal from './SessionTimeoutModal';
import { ToastProvider } from '../../../context/ToastContext';
import { LiveRegionProvider } from '../../../context/LiveRegionContext';
import { authApi } from '../../../services/api/endpoints/auth';
import { logoutSession } from '../../../services/auth/logoutSession';

const mockDisconnect = vi.fn();

vi.mock('../../../context/WalletContext', () => ({
  useWallet: () => ({ disconnect: mockDisconnect }),
}));

vi.mock('../../../services/api/endpoints/auth', () => ({
  authApi: { refresh: vi.fn() },
}));

vi.mock('../../../services/auth/logoutSession', () => ({
  logoutSession: vi.fn().mockResolvedValue(undefined),
}));

function makeToken(secondsUntilExpiry: number): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(JSON.stringify({ sub: 'user-1', exp: Math.floor(Date.now() / 1000) + secondsUntilExpiry }));
  return `${header}.${body}.signature`;
}

async function renderModal(onSessionExtended = vi.fn()) {
  render(
    <LiveRegionProvider>
      <ToastProvider>
        <MemoryRouter initialEntries={['/dashboard']}>
          <Routes>
            <Route path="/dashboard" element={<SessionTimeoutModal onSessionExtended={onSessionExtended} />} />
            <Route path="/login" element={<div>Login Page</div>} />
          </Routes>
        </MemoryRouter>
      </ToastProvider>
    </LiveRegionProvider>,
  );
  // The component schedules its timers in a microtask after mount.
  await act(async () => {});
  return { onSessionExtended };
}

describe('SessionTimeoutModal', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    localStorage.clear();
    vi.mocked(authApi.refresh).mockReset();
    vi.mocked(logoutSession).mockClear();
    mockDisconnect.mockClear();
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it('stays closed when there is no session token', async () => {
    await renderModal();

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens with the remaining time when the token expires within two minutes', async () => {
    localStorage.setItem('authToken', makeToken(60));

    await renderModal();

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Session Expiring Soon')).toBeInTheDocument();
    expect(screen.getByText('1m 0s')).toBeInTheDocument();
  });

  it('decrements the countdown as time passes', async () => {
    localStorage.setItem('authToken', makeToken(60));
    await renderModal();

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(screen.getByText('59s')).toBeInTheDocument();
  });

  it('refreshes the session and notifies the parent when Stay Signed In is clicked', async () => {
    localStorage.setItem('authToken', makeToken(60));
    vi.mocked(authApi.refresh).mockResolvedValue(undefined);
    const { onSessionExtended } = await renderModal();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /stay signed in/i }));
    });

    expect(authApi.refresh).toHaveBeenCalledTimes(1);
    expect(onSessionExtended).toHaveBeenCalledTimes(1);
    expect(logoutSession).not.toHaveBeenCalled();
  });

  it('signs out and redirects to /login when Sign Out is clicked', async () => {
    localStorage.setItem('authToken', makeToken(60));
    await renderModal();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /sign out/i }));
    });

    expect(mockDisconnect).toHaveBeenCalledTimes(1);
    expect(logoutSession).toHaveBeenCalledWith({ notifyServer: true });
    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  it('logs out without notifying the server once the token expires', async () => {
    localStorage.setItem('authToken', makeToken(5));
    await renderModal();

    await act(async () => {
      vi.advanceTimersByTime(5000);
    });

    expect(logoutSession).toHaveBeenCalledWith({ notifyServer: false });
    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });
});
