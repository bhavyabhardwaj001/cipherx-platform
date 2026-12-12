import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../src/context/AuthContext';
import { AppRoutes } from '../src/routes';

describe('Frontend Rendering', () => {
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

  it('renders landing page with CIPHER X branding, navigation, and footer', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    // Navbar & CTAs
    expect(screen.getAllByRole('link', { name: /team sign in/i }).length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: /launch interactive demo/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /staff sign in/i })).toBeInTheDocument();

    // Hero content
    expect(screen.getByRole('heading', { level: 1, name: /cipherx/i })).toBeInTheDocument();
    expect(
      screen.getByText(/eleven passengers find their seats\. the twelfth never does\./i)
    ).toBeInTheDocument();

    // Roles overview cards
    expect(screen.getByText(/01 \/\/ Participant \/ Team/i)).toBeInTheDocument();
    expect(screen.getByText(/02 \/\/ Volunteer/i)).toBeInTheDocument();
    expect(screen.getByText(/03 \/\/ Admin/i)).toBeInTheDocument();

    // Footer
    expect(screen.getByText(/DECODE • DISCOVER • DOMINATE/i)).toBeInTheDocument();
  });

  it('renders 404 page for unmatched client routes', async () => {
    render(
      <MemoryRouter initialEntries={['/some-unmatched-page']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText('404')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: /page not found/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to home/i })).toBeInTheDocument();
  });

  it('renders Engineering Case Study architecture page', async () => {
    render(
      <MemoryRouter initialEntries={['/architecture']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(
      await screen.findByRole('heading', { level: 1, name: /cipherx system architecture/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/6×6 Latin-Square Station Rotation/i)).toBeInTheDocument();
  });
});
