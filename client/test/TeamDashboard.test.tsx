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
          title: 'Clocktower Crypt',
          orderIndex: 0,
          points: 100,
          type: 'puzzle',
          locationClue: 'Look behind the sundial',
        },
      },
      checkpoints: [
        {
          _id: 'cp_1',
          code: 'ALPHA-01',
          title: 'Clocktower Crypt',
          description: 'Decrypt the hidden stone inscription.',
          locationClue: 'Look behind the sundial',
          orderIndex: 0,
          points: 100,
          type: 'puzzle',
          status: 'unlocked',
        },
        {
          _id: 'cp_2',
          code: 'BRAVO-02',
          title: 'Library Archive',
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

  it('renders team details, score, active objective, and interactive submit form', async () => {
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
                  title: 'Library Archive',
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
                    title: 'Rot13 Cipher',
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

    // Wait for checkpoint data to resolve
    await waitFor(() => {
      expect(screen.getByText('CURRENT OBJECTIVE • ALPHA-01')).toBeInTheDocument();
    });

    // Check that title and location clue are rendered
    expect(screen.getAllByText('Clocktower Crypt')).toHaveLength(2);
    expect(screen.getByText('Look behind the sundial')).toBeInTheDocument();

    // Check puzzle prompt and interactive input form resolved
    await waitFor(() => {
      expect(screen.getByText('Rot13 Cipher')).toBeInTheDocument();
      expect(screen.getByText('Decrypt: Uryyb Jbeyq')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Type your decrypted string, code, or word...')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Submit Answer/i })).toBeInTheDocument();
    });

    // Check tactical hint is rendered
    expect(screen.getByText('Hint #1')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Unlock Hint/i })).toBeInTheDocument();

    // Fill in answer and submit
    const input = screen.getByPlaceholderText('Type your decrypted string, code, or word...');
    fireEvent.change(input, { target: { value: 'Hello World' } });

    const submitBtn = screen.getByRole('button', { name: /Submit Answer/i });
    fireEvent.click(submitBtn);

    // Verify success feedback appears
    await waitFor(() => {
      expect(screen.getByText(/Checkpoint successfully solved and cleared!/i)).toBeInTheDocument();
    });
  });
});
