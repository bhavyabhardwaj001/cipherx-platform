import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../src/routes';

describe('Frontend Rendering', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            status: 'healthy',
            environment: 'test',
            uptime: 42,
            timestamp: new Date().toISOString(),
          },
        }),
      })
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders landing page with platform branding, navigation, and footer', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );

    // Navbar
    expect(screen.getByText('CipherX')).toBeInTheDocument();
    expect(screen.getByText('Milestone 1')).toBeInTheDocument();

    // Hero content
    expect(screen.getByRole('heading', { level: 1, name: /cipherx platform/i })).toBeInTheDocument();
    expect(
      screen.getByText(/a high-performance, theme-independent web platform for campus puzzle events/i)
    ).toBeInTheDocument();

    // Roles overview cards
    expect(screen.getByText('Participant / Team')).toBeInTheDocument();
    expect(screen.getByText('Volunteer')).toBeInTheDocument();
    expect(screen.getByText('Admin')).toBeInTheDocument();

    // Health card updates after fetch
    await waitFor(() => {
      expect(screen.getByText('healthy')).toBeInTheDocument();
      expect(screen.getByText('test')).toBeInTheDocument();
    });

    // Footer
    expect(screen.getByText(/theme-independent event base/i)).toBeInTheDocument();
  });

  it('renders 404 page for unmatched client routes', () => {
    render(
      <MemoryRouter initialEntries={['/some-unmatched-page']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByText('404')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: /page not found/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to home/i })).toBeInTheDocument();
  });
});
