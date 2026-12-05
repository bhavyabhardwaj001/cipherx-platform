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
    { q: 'Convert 8-bit binary 01000101 to an uppercase ASCII letter (A = 65).', options: ['D', 'E', 'F'] },
    { q: 'Shift the word "CAT" forward by +3 in A–Z (Caesar cipher). What do you get?', options: ['FDW', 'FCW', 'GEX'] },
    { q: 'What is the decimal value of the binary number 101101?', options: ['41', '43', '45'] },
    { q: 'If A = 0, B = 1, ..., Z = 25, what letter does (24 + 5) % 26 produce?', options: ['C', 'D', 'E'] },
    { q: 'What is the result of bitwise 1010 AND 1100 in binary?', options: ['1110', '0110', '1000'] },
    { q: 'How many bytes are needed to store a 24-character plain ASCII string?', options: ['24 bytes', '12 bytes', '48 bytes'] },
    { q: 'If "KHOOR" was encrypted with Caesar +3, what was the original word?', options: ['WORLD', 'HELLO', 'PILOT'] },
  ],
  'LAB-COMPLEX': [
    { q: 'Decode the International Morse sequence: .- .. .-.', options: ['AIR', 'ARM', 'ARC'] },
    { q: 'Which port number is used by HTTPS traffic by default?', options: ['80', '22', '443'] },
    { q: 'Convert the hexadecimal number 0x2A to decimal.', options: ['38', '42', '46'] },
    { q: 'In cybersecurity, what does "2FA" stand for?', options: ['Two-Factor Authentication', 'Two-File Access', 'Twin Firewall Array'] },
    { q: 'In Morse code, how many dot-units long is a dash compared to a dot?', options: ['2 times as long', '4 times as long', '3 times as long'] },
    { q: 'Which HTTP status code means "Unauthorized" (authentication required)?', options: ['400', '401', '404'] },
    { q: 'A 4-letter word was reversed to "ETAG". What is the original word?', options: ['GATE', 'TEAK', 'PAGE'] },
  ],
  CANTEENS: [
    { q: 'Using Atbash (A↔Z, B↔Y, C↔X...), what does "CAB" become?', options: ['XYZ', 'XAZ', 'XZY'] },
    { q: 'Using A=1, B=2, ..., Z=26, what 3-letter word does 20-5-1 encode?', options: ['EAT', 'TEA', 'SEA'] },
    { q: 'Each letter in "ICE" (9-3-5) is padded by +12. What numbers result?', options: ['21-15-17', '20-14-16', '21-16-18'] },
    { q: "In Atbash (A↔Z), which letter maps to 'G' (the 7th letter)?", options: ['R', 'S', 'T'] },
    { q: 'A snack costs ₹18 and tea costs ₹12. With a 10% discount on the total, how much do you pay?', options: ['₹26', '₹27', '₹28'] },
    { q: 'What is the next number in the pattern: 4, 9, 16, 25, 36, ?', options: ['49', '45', '48'] },
    { q: 'Using A=1..Z=26, what is the sum of the letter positions of "ACE"?', options: ['7', '8', '9'] },
  ],
  'ARCH-BLOCK': [
    { q: 'What is the next number in the sequence: 3, 6, 11, 18, 27, ?', options: ['36', '38', '40'] },
    { q: 'If a rectangle has a perimeter of 28 cm and a width of 6 cm, what is its area?', options: ['36 cm²', '42 cm²', '48 cm²'] },
    { q: 'A cube has a volume of 64 cm³. What is its total surface area?', options: ['96 cm²', '64 cm²', '48 cm²'] },
    { q: 'What is the next term in: 2, 3, 5, 8, 13, ?', options: ['18', '21', '23'] },
    { q: 'If you look at a 3D staircase from directly above, which architectural drawing is it?', options: ['Plan view', 'Front elevation', 'Cross-section'] },
    { q: 'How many 1×1×1 unit cubes are needed to build a solid 3×4×2 block?', options: ['18', '20', '24'] },
    { q: 'In a 3-digit lock, each digit can be 1, 2, or 3 (repeats allowed). How many combinations exist?', options: ['9', '27', '18'] },
  ],
  'AB-FRONT': [
    { q: 'In Python, what does sum(range(1, 5)) output?', options: ['10', '15', '9'] },
    { q: 'In Python, what is the output of "FLIGHT"[1:4]?', options: ['"FLI"', '"LIG"', '"LIGH"'] },
    { q: 'In Python, what does 2 ** 3 + 4 * 2 evaluate to?', options: ['24', '14', '16'] },
    { q: 'In a 0-indexed 4×4 grid starting at (0, 0), you move (+1, +2) twice (wrapping at 4). Where do you land?', options: ['(2, 0)', '(2, 2)', '(1, 2)'] },
    { q: 'What is the output of: x = [10, 20, 30]; print(x[-1] - x[0])?', options: ['10', '20', '-20'] },
    { q: 'In Python, which keyword exits a loop immediately?', options: ['continue', 'pass', 'break'] },
    { q: 'What is the result of int(16 ** 0.5) + int(9 ** 0.5) in Python?', options: ['7', '5', '12'] },
  ],
  'OPEN-AUDI': [
    { q: 'Three buses X, Y, Z park in Bays 1–3. X is not in Bay 1, and Z is in Bay 2. Which bay is X in?', options: ['Bay 1', 'Bay 2', 'Bay 3'] },
    { q: "In Vigenère (A=0), encrypt 'B' (1) with key 'D' (3). What letter do you get?", options: ['E', 'F', 'C'] },
    { q: 'A train travels at 60 km/h. How many minutes does it take to cover 45 km?', options: ['35 minutes', '45 minutes', '50 minutes'] },
    { q: 'If A > B, C < B, and D > A, which value is the smallest?', options: ['A', 'B', 'C'] },
    { q: 'In how many ways can 3 distinct buses (A, B, C) be ordered in Bays 1–3?', options: ['6', '3', '9'] },
    { q: 'If today is Sunday, what day of the week will it be 10 days from now?', options: ['Tuesday', 'Thursday', 'Wednesday'] },
    { q: 'In Boolean logic, what is (True AND False) OR True?', options: ['True', 'False', 'Undefined'] },
  ],
  DEFAULT: [
    { q: 'What is binary 1111 + 0001 in decimal?', options: ['15', '16', '17'] },
    { q: 'In Morse code, which letter is "---"?', options: ['M', 'S', 'O'] },
    { q: 'Using Atbash (A↔Z), what does "DOG" become?', options: ['WLT', 'VKS', 'WMT'] },
    { q: 'In Python, what does len("CIPHERX") return?', options: ['5', '6', '7'] },
    { q: 'What is 15% of 200?', options: ['25', '30', '35'] },
    { q: 'If A=1, B=2, ..., Z=26, which letter is 19?', options: ['S', 'T', 'R'] },
    { q: 'What is the next number in: 2, 4, 8, 16, 32, ?', options: ['48', '56', '64'] },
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
