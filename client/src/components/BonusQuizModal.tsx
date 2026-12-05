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
    { q: 'In ASCII binary, how many bits represent a single character?', options: ['4 bits', '8 bits', '16 bits'] },
    { q: 'If "H" is shifted 3 places left in the English alphabet, what letter do you get?', options: ['E', 'F', 'K'] },
    { q: 'At which departure gate was Flight VX1998 scheduled?', options: ['Gate 07', 'Gate 19', 'Gate 12'] },
    { q: 'What is the decimal value of the binary byte 00101010?', options: ['36', '42', '52'] },
    { q: 'Which prime number is the largest prime factor of 1998?', options: ['19', '29', '37'] },
    { q: "In ASCII, what is the decimal code for uppercase 'A'?", options: ['65', '64', '97'] },
    { q: 'Which bitwise operation flips every 0 to 1 and every 1 to 0?', options: ['AND', 'NOT (complement)', 'OR'] },
  ],
  'LAB-COMPLEX': [
    { q: 'What is the international Morse code distress signal "SOS"?', options: ['... --- ...', '--- ... ---', '.-. --- .-.'] },
    { q: 'What is the base of the hexadecimal number system?', options: ['8', '10', '16'] },
    { q: 'Which protocol encrypts web traffic over TLS by default?', options: ['HTTP', 'HTTPS', 'FTP'] },
    { q: 'Who is the missing passenger listed on Seat 12 of Flight VX1998?', options: ['Elena Ross', 'Clara Vance', 'Nadia Cole'] },
    { q: 'In standard Morse timing, a dash is equal to how many dot units?', options: ['2 units', '4 units', '3 units'] },
    { q: 'In standard ITU Morse timing, what is the gap between two letters?', options: ['1 dot unit', '3 dot units', '7 dot units'] },
    { q: 'Which aviation frequency band is used for VHF cockpit voice radio?', options: ['118–137 MHz', '2.4–5.0 GHz', '20–200 Hz'] },
  ],
  CANTEENS: [
    { q: 'In the Atbash mirror cipher, what letter does "A" map to?', options: ['M', 'N', 'Z'] },
    { q: 'Using A=1..Z=26, which number represents the letter "M"?', options: ['12', '13', '14'] },
    { q: 'What is the only even prime number?', options: ['2', '4', '0'] },
    { q: 'From which city airport (code BHO) was Flight VX1998 departing?', options: ['Bengaluru (BLR)', 'Hyderabad (HYD)', 'Bhopal (BHO)'] },
    { q: 'How many letters are in the standard English alphabet?', options: ['24', '26', '28'] },
    { q: 'In the Atbash mirror cipher, what letter does "Z" map to?', options: ['A', 'M', 'Y'] },
    { q: 'What is the result of (15 + 12) % 26?', options: ['0', '2', '1'] },
  ],
  'ARCH-BLOCK': [
    { q: 'What is the next number in the Fibonacci sequence: 1, 1, 2, 3, 5, 8, ?', options: ['11', '13', '15'] },
    { q: 'What is the sum of interior angles of any quadrilateral?', options: ['180 degrees', '270 degrees', '360 degrees'] },
    { q: 'What is the decimal number 10 in 4-bit binary?', options: ['1010', '1100', '1001'] },
    { q: 'How many Black-Box Shards must be recovered on Flight VX1998?', options: ['4', '6', '8'] },
    { q: 'In a right-angled triangle, what is the longest side opposite the right angle called?', options: ['Hypotenuse', 'Adjacent', 'Tangent'] },
    { q: 'How many faces does a standard cube have?', options: ['4', '8', '6'] },
    { q: 'In orthographic projection, which view looks directly down from above?', options: ['Front elevation', 'Plan (Top view)', 'Section view'] },
  ],
  'AB-FRONT': [
    { q: 'In Python, what does list(range(4)) produce?', options: ['[0, 1, 2, 3]', '[1, 2, 3, 4]', '[0, 1, 2, 3, 4]'] },
    { q: 'What is the result of 17 % 5 in Python?', options: ['3.4', '2', '3'] },
    { q: 'Which Python built-in converts "42" or 4.0 into a whole integer?', options: ['str()', 'float()', 'int()'] },
    { q: 'What is the time complexity of binary search on a sorted array of size n?', options: ['O(log n)', 'O(n)', 'O(n^2)'] },
    { q: 'What is 2 raised to the power of 3 (2 ** 3 in Python)?', options: ['6', '8', '9'] },
    { q: 'In Python, what does len("VX1998") return?', options: ['4', '5', '6'] },
    { q: 'Which Python index accesses the first element of a list?', options: ['0', '1', '-1'] },
  ],
  'OPEN-AUDI': [
    { q: 'In how many ways can 4 distinct buses be parked in 4 bays?', options: ['12', '16', '24'] },
    { q: 'Which polyalphabetic cipher uses a keyword and a 26x26 letter grid?', options: ['Vigenere', 'Caesar', 'Atbash'] },
    { q: 'How many sides does a regular hexagon have?', options: ['5', '6', '8'] },
    { q: 'Which seat number on Flight VX1998 was painted for the investigator?', options: ['Seat 01', 'Seat 07', 'Seat 12'] },
    { q: 'Which logic gate outputs 1 only when its two inputs are different?', options: ['XOR', 'AND', 'NOR'] },
    { q: 'If 5 buses are parked in Bays 1–5, how many total permutations (5!) exist?', options: ['60', '100', '120'] },
    { q: 'What is 2^5 + 8?', options: ['40', '38', '44'] },
  ],
  DEFAULT: [
    { q: 'On Flight VX1998, what is the flight number of Elena Ross’s charter?', options: ['Flight 12X', 'Flight VX1998', 'Flight BHO-12'] },
    { q: 'In ASCII binary, how many bits represent a single character?', options: ['4 bits', '6 bits', '8 bits'] },
    { q: 'Which Morse code pattern represents a single letter "E"?', options: ['. (one dot)', '- (one dash)', '.- (dot-dash)'] },
    { q: 'In the Atbash mirror cipher, what does "A" map to?', options: ['M', 'N', 'Z'] },
    { q: 'In Python, what does range(1, 5) produce?', options: ['[1, 2, 3, 4, 5]', '[1, 2, 3, 4]', '[0, 1, 2, 3, 4]'] },
    { q: 'How many Black-Box Shards are hidden around campus?', options: ['6', '4', '8'] },
    { q: 'What is the 4-bit binary representation of decimal 5?', options: ['0100', '0110', '0101'] },
  ],
};

export const BonusQuizModal: React.FC<BonusQuizModalProps> = ({
  isOpen,
  checkpointId,
  checkpointCode,
  onClose,
}) => {
  const questions = (checkpointCode && QUIZ_BANK[checkpointCode]) || QUIZ_BANK.DEFAULT;
  const totalQuestions = questions.length;

  const [answers, setAnswers] = useState<(number | null)[]>(() =>
    Array(totalQuestions).fill(null)
  );
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);
  const [resultMsg, setResultMsg] = useState<string | null>(null);
  const [earned, setEarned] = useState<number>(0);

  useEffect(() => {
    if (isOpen) {
      setAnswers(Array(totalQuestions).fill(null));
      setCurrentStep(0);
      setResultMsg(null);
      setEarned(0);
    }
  }, [isOpen, checkpointId, totalQuestions]);

  if (!isOpen || !checkpointId) return null;

  const currentQuestion = questions[currentStep];
  const currentSelected = answers[currentStep];
  const isLastStep = currentStep === totalQuestions - 1;
  const allAnswered = answers.every((a) => a !== null);

  const handleSelectOption = (oIdx: number) => {
    setAnswers((prev) => prev.map((v, i) => (i === currentStep ? oIdx : v)));
  };

  const handleNext = () => {
    if (currentSelected === null) return;
    if (currentStep < totalQuestions - 1) {
      setCurrentStep((s) => s + 1);
    }
  };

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
              {totalQuestions}-Question Bonus Quiz (+5 pts each · +{totalQuestions * 5} max)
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
              {/* Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span className="text-emerald-400 font-bold">
                    QUESTION {currentStep + 1} OF {totalQuestions}
                  </span>
                  <span>+5 PTS PER CORRECT ANSWER</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 transition-all duration-300"
                    style={{ width: `${((currentStep + 1) / totalQuestions) * 100}%` }}
                  />
                </div>
              </div>

              {/* Single Question Card (non-copyable, one at a time) */}
              <div
                className="space-y-3 p-4 rounded bg-black/60 border border-white/10 select-none"
                style={{ WebkitUserSelect: 'none', WebkitTouchCallout: 'none' }}
                onCopy={(e) => e.preventDefault()}
                onCut={(e) => e.preventDefault()}
                onContextMenu={(e) => e.preventDefault()}
              >
                <p className="text-sm font-mono text-slate-100 font-semibold leading-relaxed">
                  {currentStep + 1}. {currentQuestion.q}
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {currentQuestion.options.map((opt, oIdx) => {
                    const selected = currentSelected === oIdx;
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() => handleSelectOption(oIdx)}
                        className={`px-3.5 py-2.5 rounded border text-left font-mono text-xs cursor-pointer transition ${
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

              {!isLastStep ? (
                <button
                  type="button"
                  disabled={currentSelected === null}
                  onClick={handleNext}
                  className="w-full py-3 rounded-md bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-mono text-xs font-black uppercase tracking-wider cursor-pointer"
                >
                  Next Question ({currentStep + 2}/{totalQuestions}) &rarr;
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!allAnswered || submitting}
                  className="w-full py-3 rounded-md bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-mono text-xs font-black uppercase tracking-wider cursor-pointer"
                >
                  {submitting ? 'Submitting...' : 'Submit Bonus Quiz'}
                </button>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
