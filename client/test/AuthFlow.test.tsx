import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../src/context/AuthContext';
import { AppRoutes } from '../src/routes';

describe('Frontend Authentication & Protected Routes Flow', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((url: string) => {
        if (url.includes('/api/v1/auth/me')) {
          return Promise.resolve({
            ok: false,
            status: 401,
            json: async () => ({ success: false, error: { code: 'UNAUTHORIZED' } }),
          });
        }
        if (url.includes('/api/v1/health')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: { status: 'healthy', environment: 'test', uptime: 10 },
            }),
          });
        }
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({ success: true, data: {} }),
        });
      })
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders Team login page with Team Code and PIN inputs', async () => {
    render(
      <MemoryRouter initialEntries={['/login/team']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByRole('heading', { name: /participant sign in/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/team id \/ code/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/team pin/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in as team/i })).toBeInTheDocument();
  });

  it('renders Staff login page with Username/Email and Password inputs', async () => {
    render(
      <MemoryRouter initialEntries={['/login/staff']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByRole('heading', { name: /staff & admin sign in/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/username or email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  it('redirects unauthenticated users trying to access protected team dashboard to /login/team', async () => {
    render(
      <MemoryRouter initialEntries={['/team/dashboard']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /participant sign in/i })).toBeInTheDocument();
    });
  });

  it('redirects unauthenticated users trying to access admin dashboard to /login/staff', async () => {
    render(
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /staff & admin sign in/i })).toBeInTheDocument();
    });
  });

  it('renders participant dashboard when authenticated as team', async () => {
    // Stub /auth/me to return active team user
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((url: string) => {
        if (url.includes('/api/v1/auth/me')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: {
                user: {
                  id: 'team123',
                  role: 'team',
                  identifier: 'TEAM_ALPHA',
                  name: 'Team Alpha',
                },
              },
            }),
          });
        }
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({ success: true, data: {} }),
        });
      })
    );

    render(
      <MemoryRouter initialEntries={['/team/dashboard']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Team Alpha' })).toBeInTheDocument();
      expect(screen.getByText('TEAM_ALPHA')).toBeInTheDocument();
      expect(screen.getByText('TEAM PORTAL')).toBeInTheDocument();
      expect(screen.getByText('Active Team Account')).toBeInTheDocument();
    });
  });

  it('renders admin console when authenticated as admin', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((url: string) => {
        if (url.includes('/api/v1/auth/me')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: {
                user: {
                  id: 'admin123',
                  role: 'admin',
                  identifier: 'head_admin',
                  name: 'head_admin',
                },
              },
            }),
          });
        }
        if (url.includes('/api/v1/admin/teams')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: {
                teams: [
                  {
                    _id: 't1',
                    teamCode: 'BETA01',
                    teamName: 'Beta Testers',
                    status: 'active',
                    createdAt: new Date().toISOString(),
                  },
                ],
              },
            }),
          });
        }
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({ success: true, data: {} }),
        });
      })
    );

    render(
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('ADMIN CONSOLE')).toBeInTheDocument();
      expect(screen.getByText('Event Administration')).toBeInTheDocument();
      expect(screen.getByText('Beta Testers')).toBeInTheDocument();
    });
  });

  it('redirects to /unauthorized when user role lacks required permissions', async () => {
    // Authenticated as team, but attempting to reach /admin/dashboard
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((url: string) => {
        if (url.includes('/api/v1/auth/me')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: {
                user: {
                  id: 'team123',
                  role: 'team',
                  identifier: 'TEAM_ALPHA',
                  name: 'Team Alpha',
                },
              },
            }),
          });
        }
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({ success: true, data: {} }),
        });
      })
    );

    render(
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /access denied/i })).toBeInTheDocument();
      expect(screen.getByText('403')).toBeInTheDocument();
    });
  });
});
