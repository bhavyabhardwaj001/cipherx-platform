import React, { useState, useEffect } from 'react';

interface BonusQuizModalProps {
  isOpen: boolean;
  checkpointId: string | null;
  checkpointCode?: string | null;
  onClose: (bonusPoints: number) => void;
}

interface QuizQuestion {
  q: string;
  options: string[];
}

const QUIZ_BANK: Record<string, QuizQuestion[]> = {
  MPH: [
    { q: '1. In ASCII binary, how many bits represent a single character?', options: ['4 bits', '8 bits', '16 bits'] },
    { q: '2. If "H" is shifted 3 places left in the English alphabet, what letter do you get?', options: ['E', 'F', 'K'] },
    { q: '3. At which departure gate was Flight VX1998 scheduled?', options: ['Gate 07', 'Gate 19', 'Gate 12'] },
    { q: '4. What is the decimal value of the binary byte 00101010?', options: ['36', '42', '52'] },
    { q: '5. Which prime number is the largest prime factor of 1998?', options: ['19', '29', '37'] },
  ],
  'LAB-COMPLEX': [
    { q: '1. What is the international Morse code distress signal "SOS"?', options: ['... --- ...', '--- ... ---', '.-. --- .-.'] },
    { q: '2. What is the base of the hexadecimal number system?', options: ['8', '10', '16'] },
    { q: '3. Which protocol encrypts web traffic over TLS by default?', options: ['HTTP', 'HTTPS', 'FTP'] },
    { q: '4. Who is the missing passenger listed on Seat 12 of Flight VX1998?', options: ['Elena Ross', 'Clara Vance', 'Nadia Cole'] },
    { q: '5. In standard Morse timing, a dash is equal to how many dot units?', options: ['2 units', '4 units', '3 units'] },
  ],
  CANTEENS: [
    { q: '1. In the Atbash mirror cipher, what letter does "A" map to?', options: ['M', 'N', 'Z'] },
    { q: '2. Using A=1..Z=26, which number represents the letter "M"?', options: ['12', '13', '14'] },
    { q: '3. What is the only even prime number?', options: ['2', '4', '0'] },
    { q: '4. From which city airport (code BHO) was Flight VX1998 departing?', options: ['Bengaluru (BLR)', 'Hyderabad (HYD)', 'Bhopal (BHO)'] },
    { q: '5. How many letters are in the standard English alphabet?', options: ['24', '26', '28'] },
  ],
  'ARCH-BLOCK': [
    { q: '1. What is the next number in the Fibonacci sequence: 1, 1, 2, 3, 5, 8, ?', options: ['11', '13', '15'] },
    { q: '2. What is the sum of interior angles of any quadrilateral?', options: ['180 degrees', '270 degrees', '360 degrees'] },
    { q: '3. What is the decimal number 10 in 4-bit binary?', options: ['1010', '1100', '1001'] },
    { q: '4. How many Black-Box Shards must be recovered on Flight VX1998?', options: ['4', '6', '8'] },
    { q: '5. In a right-angled triangle, what is the longest side opposite the right angle called?', options: ['Hypotenuse', 'Adjacent', 'Tangent'] },
  ],
  'AB-FRONT': [
    { q: '1. In Python, what does list(range(4)) produce?', options: ['[0, 1, 2, 3]', '[1, 2, 3, 4]', '[0, 1, 2, 3, 4]'] },
    { q: '2. What is the result of 17 % 5 in Python?', options: ['3.4', '3', '2'] },
    { q: '3. Which Python built-in converts "42" or 4.0 into a whole integer?', options: ['str()', 'float()', 'int()'] },
    { q: '4. What is the time complexity of binary search on a sorted array of size n?', options: ['O(log n)', 'O(n)', 'O(n^2)'] },
    { q: '5. What is 2 raised to the power of 3 (2 ** 3 in Python)?', options: ['6', '8', '9'] },
  ],
  'OPEN-AUDI': [
    { q: '1. In how many ways can 4 distinct buses be parked in 4 bays?', options: ['12', '16', '24'] },
    { q: '2. Which polyalphabetic cipher uses a keyword and a 26x26 letter grid?', options: ['Vigenere', 'Caesar', 'Atbash'] },
    { q: '3. How many sides does a regular hexagon have?', options: ['5', '6', '8'] },
    { q: '4. Which seat number on Flight VX1998 was painted for the investigator?', options: ['Seat 01', 'Seat 07', 'Seat 12'] },
    { q: '5. Which logic gate outputs 1 only when its two inputs are different?', options: ['XOR', 'AND', 'NOR'] },
  ],
  DEFAULT: [
    { q: '1. On Flight VX1998, what is the flight number of Elena Ross’s charter?', options: ['Flight 12X', 'Flight VX1998', 'Flight BHO-12'] },
    { q: '2. In ASCII binary, how many bits represent a single character?', options: ['4 bits', '6 bits', '8 bits'] },
    { q: '3. Which Morse code pattern represents a single letter "E"?', options: ['. (one dot)', '- (one dash)', '.- (dot-dash)'] },
    { q: '4. In the Atbash mirror cipher, what does "A" map to?', options: ['M', 'N', 'Z'] },
    { q: '5. In Python, what does range(1, 5) produce?', options: ['[1, 2, 3, 4, 5]', '[1, 2, 3, 4]', '[0, 1, 2, 3, 4]'] },
  ],
};

export const BonusQuizModal: React.FC<BonusQuizModalProps> = ({
  isOpen,
  checkpointId,
  checkpointCode,
  onClose,
}) => {
  const [answers, setAnswers] = useState<(number | null)[]>([null, null, null, null, null]);
  const [submitting, setSubmitting] = useState(false);
  const [resultMsg, setResultMsg] = useState<string | null>(null);
  const [earned, setEarned] = useState<number>(0);

  useEffect(() => {
    if (isOpen) {
      setAnswers([null, null, null, null, null]);
      setResultMsg(null);
      setEarned(0);
    }
  }, [isOpen, checkpointId]);

  if (!isOpen || !checkpointId) return null;

  const questions = (checkpointCode && QUIZ_BANK[checkpointCode]) || QUIZ_BANK.DEFAULT;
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
              <span className="inline-block px-2.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-300">
                QUIZ COMPLETED
              </span>
              <p className="text-sm font-mono font-bold text-white">{resultMsg}</p>
              <p className="text-lg font-mono font-black text-emerald-300">+{earned} pts earned</p>
              <button
                type="button"
                onClick={() => onClose(earned)}
                className="w-full py-2.5 rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs font-black uppercase cursor-pointer"
              >
                Continue to Next Clue &rarr;
              </button>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              {questions.map((item, qIdx) => (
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
