import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { DemoDashboardPage } from '../src/pages/DemoDashboardPage';

describe('Interactive Demo Mode', () => {
  it('simulates QR scan, solves Station 1, and completes Final Terminal', async () => {
    render(
      <MemoryRouter>
        <DemoDashboardPage />
      </MemoryRouter>
    );

    expect(screen.getByText(/Interactive Demo Sandbox/i)).toBeInTheDocument();
    expect(screen.getByText(/Flight 12X Explorer/i)).toBeInTheDocument();

    // Simulate QR scan on Station 1 (MPH)
    fireEvent.click(screen.getByRole('button', { name: /simulate qr scan \(demo\)/i }));
    expect(await screen.findByText(/The Lion's Ledger \(Memory Dump\)/i)).toBeInTheDocument();

    // Solve Station 1 with ROAR
    const input = screen.getByPlaceholderText(/enter decoded passcode/i);
    fireEvent.change(input, { target: { value: 'ROAR' } });
    fireEvent.click(screen.getByRole('button', { name: /submit passcode/i }));
    expect(await screen.findByText('100 pts')).toBeInTheDocument();

    // Quick-jump to Final Terminal
    fireEvent.click(screen.getByRole('button', { name: /7\. final terminal/i }));
    fireEvent.click(await screen.findByRole('button', { name: /simulate final gate qr/i }));

    // Stage 1 -> Stage 2 -> Stage 3
    fireEvent.change(screen.getByPlaceholderText(/enter stage 1 keyword/i), {
      target: { value: 'REGISTERNOW' },
    });
    fireEvent.click(screen.getByRole('button', { name: /verify stage 1/i }));

    fireEvent.change(screen.getByPlaceholderText(/enter 6-letter key/i), {
      target: { value: 'RFTRJC' },
    });
    fireEvent.click(screen.getByRole('button', { name: /verify stage 2/i }));

    fireEvent.change(screen.getByPlaceholderText(/enter decoded final phrase/i), {
      target: { value: 'SEATTWELVEISYOURS' },
    });
    fireEvent.click(screen.getByRole('button', { name: /crack final terminal/i }));

    expect(await screen.findByText(/FLIGHT VX1998 CASE CLOSED/i)).toBeInTheDocument();
    expect(screen.getAllByText(/350 pts/i).length).toBeGreaterThan(0);
  });
});
