import React, { useState } from 'react';

interface BonusQuizModalProps {
  isOpen: boolean;
  checkpointId: string | null;
  onClose: (bonusPoints: number) => void;
}

const QUESTIONS = [
  {
    q: '1. On Flight VX1998, what is the flight number of Elena Ross’s charter?',
    options: ['Flight 12X', 'Flight VX1998', 'Flight BHO-12'],
  },
  {
    q: '2. In ASCII binary, how many bits represent a single character?',
    options: ['4 bits', '6 bits', '8 bits'],
  },
  {
    q: '3. Which Morse code pattern represents a single letter "E"?',
    options: ['. (one dot)', '- (one dash)', '.- (dot-dash)'],
  },
  {
    q: '4. In the Atbash mirror cipher, what does "A" map to?',
    options: ['M', 'N', 'Z'],
  },
  {
    q: '5. In Python, what does range(1, 5) produce?',
    options: ['[1, 2, 3, 4, 5]', '[1, 2, 3, 4]', '[0, 1, 2, 3, 4]'],
  },
];

export const BonusQuizModal: React.FC<BonusQuizModalProps> = ({
  isOpen,
  checkpointId,
  onClose,
}) => {
  const [answers, setAnswers] = useState<(number | null)[]>([null, null, null, null, null]);
  const [submitting, setSubmitting] = useState(false);
  const [resultMsg, setResultMsg] = useState<string | null>(null);
  const [earned, setEarned] = useState<number>(0);

  if (!isOpen || !checkpointId) return null;

  const allAnswered = answers.every((a) => a !== null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allAnswered) return;
    setSubmitting(true);

    try {
      const res = await fetch(`/api/v1/team/checkpoints/${checkpointId}/bonus-quiz`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers }),
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: { message: string; bonusPoints: number };
      };
      if (res.ok && json.success && json.data) {
        setEarned(json.data.bonusPoints);
        setResultMsg(json.data.message);
      } else {
        setResultMsg('Bonus quiz could not be recorded.');
      }
    } catch {
      setResultMsg('Network error submitting bonus quiz.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-3 sm:p-4">
      <div className="max-w-lg w-full bg-[#0c120f] border border-emerald-500/40 rounded-lg overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-4 py-3 bg-black/70 border-b border-white/10 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono text-amber-400 uppercase tracking-widest block">
              FAST-SOLVER BONUS (&lt; 3 MIN)
            </span>
            <h3 className="text-sm font-bold text-white font-mono">
              5-Question Bonus Quiz (+5 pts each)
            </h3>
          </div>
          {resultMsg && (
            <button
              type="button"
              onClick={() => onClose(earned)}
              className="px-3 py-1 rounded bg-emerald-500 text-slate-950 font-mono text-xs font-bold cursor-pointer"
            >
              Continue
            </button>
          )}
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {resultMsg ? (
            <div className="p-5 rounded-md bg-emerald-500/15 border border-emerald-400/50 text-center space-y-3">
              <p className="text-sm font-mono font-bold text-emerald-300">{resultMsg}</p>
              <button
                type="button"
                onClick={() => onClose(earned)}
                className="px-5 py-2.5 rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs font-black uppercase cursor-pointer"
              >
                Reveal Next Clue &rarr;
              </button>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              {QUESTIONS.map((item, qIdx) => (
                <div key={qIdx} className="space-y-2 p-3 rounded bg-black/50 border border-white/10">
                  <p className="text-xs font-mono text-slate-200 font-semibold">{item.q}</p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {item.options.map((opt, oIdx) => {
                      const selected = answers[qIdx] === oIdx;
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => prev.map((v, i) => (i === qIdx ? oIdx : v)))
                          }
                          className={`px-3 py-2 rounded border text-left font-mono text-xs cursor-pointer transition ${
                            selected
                              ? 'bg-emerald-500/20 border-emerald-400 text-white font-bold'
                              : 'bg-[#0c120f] border-white/10 text-slate-300 hover:border-white/25'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              <button
                type="submit"
                disabled={!allAnswered || submitting}
                className="w-full py-3 rounded-md bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-mono text-xs font-black uppercase tracking-wider cursor-pointer"
              >
                {submitting ? 'Submitting...' : 'Submit Bonus Quiz'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
