import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { TeamDashboardPage } from '../src/pages/participant/TeamDashboardPage';
import { AuthContext } from '../src/context/AuthContext';

describe('TeamDashboard Component', () => {
  const mockUser = {
    id: 'team_id_123',
    identifier: 'CYBER-01',
    name: 'Cyber Detectives',
    role: 'team' as const,
  };

  const mockCheckpointsData = {
    success: true,
    data: {
      summary: {
        totalCheckpoints: 2,
        completedCheckpoints: 0,
        score: 75,
        currentCheckpoint: {
          _id: 'cp_1',
          code: 'ALPHA-01',
          title: 'Forward Galley & First Class',
          orderIndex: 0,
          points: 100,
          type: 'puzzle',
          locationClue: 'Look behind the seat pocket in row 12',
          isStationCheckedIn: true,
        },
      },
      checkpoints: [
        {
          _id: 'cp_1',
          code: 'ALPHA-01',
          title: 'Forward Galley & First Class',
          description: 'Decrypt the missing luggage tag inscription.',
          locationClue: 'Look behind the seat pocket in row 12',
          orderIndex: 0,
          points: 100,
          type: 'puzzle',
          status: 'unlocked',
          isStationCheckedIn: true,
        },
        {
          _id: 'cp_2',
          code: 'BRAVO-02',
          title: 'Avionics Bay & Cockpit',
          orderIndex: 1,
          points: 150,
          type: 'puzzle',
          status: 'locked',
        },
      ],
    },
  };

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders Flight 12X telemetry, name shards HUD, and interactive passcode form', async () => {
    // Mock global fetch for team checkpoints and puzzle details
    vi.spyOn(globalThis, 'fetch').mockImplementation((input: RequestInfo | URL) => {
      const url = input.toString();

      if (url.includes('/api/v1/team/checkpoints/cp_1/submit')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              success: true,
              data: {
                correct: true,
                message: 'Checkpoint successfully solved and cleared!',
                pointsAwarded: 100,
                isEventComplete: false,
                nextCheckpoint: {
                  _id: 'cp_2',
                  code: 'BRAVO-02',
                  title: 'Avionics Bay & Cockpit',
                  orderIndex: 1,
                  points: 150,
                  type: 'puzzle',
                },
              },
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        );
      }

      if (url.includes('/api/v1/team/checkpoints/cp_1')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              success: true,
              data: {
                checkpoint: mockCheckpointsData.data.checkpoints[0],
                puzzles: [
                  {
                    _id: 'puz_1',
                    title: 'Luggage Tag Shard',
                    prompt: 'Decrypt: Uryyb Jbeyq',
                    puzzleType: 'text_input',
                    hints: [
                      { hintNumber: 1, penaltyPoints: 10, isUnlocked: false },
                    ],
                  },
                ],
              },
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        );
      }

      if (url.includes('/api/v1/team/checkpoints')) {
        return Promise.resolve(
          new Response(JSON.stringify(mockCheckpointsData), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          })
        );
      }

      return Promise.reject(new Error(`Unhandled fetch: ${url}`));
    });

    render(
      <MemoryRouter>
        <AuthContext.Provider
          value={{
            user: mockUser,
            loading: false,
            error: null,
            loginTeam: vi.fn(),
            loginStaff: vi.fn(),
            logout: vi.fn(),
            refreshUser: vi.fn(),
          }}
        >
          <TeamDashboardPage />
        </AuthContext.Provider>
      </MemoryRouter>
    );

    // Initial check for team profile and score
    expect(screen.getByText('Cyber Detectives')).toBeInTheDocument();
    expect(screen.getByText('CYBER-01')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText('75 pts')).toBeInTheDocument();
    });

    // Flight VX1998 HUD check
    expect(screen.getByText(/FLIGHT VX1998 • IN-FLIGHT INVESTIGATION TERMINAL/i)).toBeInTheDocument();
    expect(screen.getByText(/Black-Box Shards & Group Keyword/i)).toBeInTheDocument();

    // Wait for checkpoint data to resolve
    await waitFor(() => {
      expect(screen.getByText('CURRENT OBJECTIVE • ALPHA-01')).toBeInTheDocument();
    });

    // Check that title and location clue are rendered
    expect(screen.getAllByText('Forward Galley & First Class')).toHaveLength(2);
    expect(screen.getByText('Look behind the seat pocket in row 12')).toBeInTheDocument();

    // Check puzzle prompt and interactive input form resolved
    await waitFor(() => {
      expect(screen.getByText('Luggage Tag Shard')).toBeInTheDocument();
      expect(screen.getByText('Decrypt: Uryyb Jbeyq')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Type your decrypted string or passcode...')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Submit Passcode/i })).toBeInTheDocument();
    });

    // Check tactical clue is rendered and shows penalty confirmation on click
    expect(screen.getByText('Puzzle Clue')).toBeInTheDocument();
    const unlockClueBtn = screen.getByRole('button', { name: /Unlock Clue/i });
    expect(unlockClueBtn).toBeInTheDocument();
    fireEvent.click(unlockClueBtn);
    expect(screen.getByText(/This will cost you/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Cancel/i }));

    // Fill in answer and submit
    const input = screen.getByPlaceholderText('Type your decrypted string or passcode...');
    fireEvent.change(input, { target: { value: 'Hello World' } });

    const submitBtn = screen.getByRole('button', { name: /Submit Passcode/i });
    fireEvent.click(submitBtn);

    // Verify success feedback appears
    await waitFor(() => {
      expect(screen.getByText(/Checkpoint successfully solved and cleared!/i)).toBeInTheDocument();
    });
  });
});
