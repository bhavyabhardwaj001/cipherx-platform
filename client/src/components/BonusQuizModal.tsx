import React, { useState, useEffect } from 'react';
import { apiFetch } from '../utils/api';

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
    { q: 'Convert 8-bit binary 01001010 to an uppercase ASCII letter (A = 65), then shift it 4 places back in A–Z.', options: ['E', 'F', 'G'] },
    { q: 'Reverse the bits of 01010010 (MSB↔LSB), then convert the resulting binary to decimal.', options: ['74', '82', '76'] },
    { q: 'Encrypt "SKY" with Caesar +5, then reverse the encrypted letters. What 3-letter string results?', options: ['XPD', 'DQX', 'DPX'] },
    { q: 'Compute (0b110110 ^ 0b101101) in binary, then convert the result to decimal.', options: ['25', '27', '29'] },
    { q: 'XOR the ASCII bytes for "M" (01001101) and "A" (01000001) bit-by-bit. What decimal number results?', options: ['10', '14', '12'] },
    { q: 'ASCII decimals 67-65-84 spell a word. Shift every letter +2 forward in A–Z. What string results?', options: ['ECV', 'DBU', 'FDW'] },
    { q: 'Evaluate (0x3A + 0b1011) - 19 in decimal.', options: ['48', '50', '52'] },
  ],
  'LAB-COMPLEX': [
    { q: 'Decode the reversed Morse signal "- .. -- .", then reverse the letters to recover the true word.', options: ['EMIT', 'ITEM', 'MITE'] },
    { q: 'At 10 WPM (120 ms dot, 1:3 dot-dash, 1-unit intra-gap, 3-unit letter-gap), how long does "SOS" (... --- ...) take?', options: ['2.76 s', '3.00 s', '3.24 s'] },
    { q: 'Convert hexadecimal 0x4E to decimal, then subtract binary 0b11011.', options: ['49', '51', '53'] },
    { q: 'Decode the International Morse "-.-. --- -.. ." and shift every letter +1 forward in A–Z.', options: ['DPEF', 'DPDF', 'BNCF'] },
    { q: 'A /24 network is split into two /25 subnets. How many total usable host IPs exist across BOTH subnets combined?', options: ['254', '256', '252'] },
    { q: "In ASCII, 'a' is 97 and 'A' is 65. What is the hexadecimal representation of 'd'?", options: ['0x62', '0x64', '0x68'] },
    { q: 'If "WING" is converted to International Morse (.-- .. -. --.), how many total dashes (-) are transmitted?', options: ['5', '4', '6'] },
  ],
  CANTEENS: [
    { q: 'Apply Atbash (A↔Z) to "MENU", then convert each resulting letter to A1Z26 (A=1..Z=26).', options: ['13-22-14-6', '14-21-13-6', '14-22-13-6'] },
    { q: 'A receipt padded by +12 reads 36-31-34-33. Subtract 12, then apply Atbash (A↔Z) to recover the word.', options: ['CAFE', 'CHEF', 'CAKE'] },
    { q: 'Convert "TEA" to A1Z26 (A=1..Z=26), sum the three numbers, and multiply the sum by 3.', options: ['78', '75', '81'] },
    { q: '2 coffees + 3 samosas cost ₹105. 1 coffee + 2 samosas cost ₹65. What is the price of 1 samosa?', options: ['₹15', '₹20', '₹25'] },
    { q: 'Using Atbash (A↔Z), what 4-letter English word decrypts from "UREV"?', options: ['FOUR', 'FIVE', 'NINE'] },
    { q: 'Find the next number in the sequence: 5, 11, 23, 47, 95, ?', options: ['191', '189', '193'] },
    { q: 'Apply Atbash (A↔Z) to "BHO", then shift each resulting letter +1 forward in A–Z.', options: ['XRL', 'ZSL', 'ZTM'] },
  ],
  'ARCH-BLOCK': [
    { q: 'Find the next number in the sequence: 2, 5, 14, 41, 122, ?', options: ['364', '365', '367'] },
    { q: 'A 2×2 blueprint has heights [[3, 1], [0, 2]]. Shift [["A","B"],["C","D"]] forward by cell heights (ignore 0).', options: ['DBE', 'EDF', 'DCF'] },
    { q: 'A solid 4×4×4 cube is painted outside and cut into 64 unit cubes. How many have EXACTLY 2 painted faces?', options: ['24', '16', '32'] },
    { q: 'A room floor is 12 m × 9 m. How many square tiles of side 1.5 m are needed to cover it?', options: ['36', '48', '54'] },
    { q: 'What is the next term in the sequence: 1, 2, 6, 24, 120, ?', options: ['720', '600', '840'] },
    { q: 'A triangle has sides 9 cm, 12 cm, and 15 cm. What is its area?', options: ['45 cm²', '60 cm²', '54 cm²'] },
    { q: "How many distinct 3-letter codes can be formed from {A, B, C, D} with no repeats if 'A' cannot be first?", options: ['12', '18', '24'] },
  ],
  'AB-FRONT': [
    { q: 'Trace Python: s = 0; for i in range(1, 6): s += i if i % 2 == 0 else -i. What is s?', options: ['-3', '3', '-2'] },
    { q: 'Trace Python: a = [2, 4, 6, 8]; b = [x // 2 for x in a[1:]]; print(sum(b)). What prints?', options: ['10', '9', '8'] },
    { q: 'In a 1-indexed 4×4 matrix starting at (R1, C1), apply hops (+2,+1), (+3,+2), (+1,+3) wrapping 4→1. Final cell?', options: ['(R2, C3)', '(R3, C2)', '(R3, C3)'] },
    { q: 'Given d = [3, 5, 2, 4], compute checksum digit (d[i-1] * i + d[3]) % 10 for i = 1, 2, 3, 4.', options: ['7400', '7410', '6400'] },
    { q: 'Trace Python: w = "VX1998"; print(w[::-1][1:4]). What prints?', options: ['"899"', '"991"', '"91X"'] },
    { q: 'Trace Python: x = 1; for _ in range(4): x = x * 2 + 1; print(x). What prints?', options: ['15', '29', '31'] },
    { q: 'Trace Python: a = [1, 2, 3]; b = a; b.append(4); print(len(a) + b[0]). What prints?', options: ['5', '4', '7'] },
  ],
  'OPEN-AUDI': [
    { q: '4 buses (A, B, C, D) sit in Bays 1–4. D is in Bay 2, C is in Bay 4, and B is left of A. Order (Bay 1→4)?', options: ['ADBC', 'BCAD', 'BDAC'] },
    { q: 'Decrypt Vigenère ciphertext "LXFOP" using key "LEMON" (A=0). What are the first 3 plaintext letters?', options: ['ATT', 'ASS', 'ART'] },
    { q: '4 friends (P, Q, R, S) have distinct heights: P > Q, R < S, and S < Q. Order from tallest to shortest?', options: ['PSQR', 'PQSR', 'QPSR'] },
    { q: 'Loads: {A:3, B:5, C:4, D:6, E:2}, Bay order: E-B-A-D-C. Join Bays 1,3,5 with (Bay 2 Load × Bay 4 Load).', options: ['EAC24', 'EBC30', 'EAC30'] },
    { q: 'A clock shows 3:15. What is the exact angle (in degrees) between the hour and minute hands?', options: ['7.5°', '0°', '15°'] },
    { q: 'Out of 30 students, 18 play chess, 15 play carrom, and 6 play neither. How many play BOTH?', options: ['6', '12', '9'] },
    { q: 'Exactly 1 statement is TRUE: (1) Box 1 has gold. (2) Box 1 is empty. (3) Box 2 is empty. Where is the gold?', options: ['Box 2', 'Box 1', 'Box 3'] },
  ],
  DEFAULT: [
    { q: 'Convert binary 01000110 to ASCII (A=65), then shift +3 forward in A–Z.', options: ['H', 'I', 'J'] },
    { q: 'Decode International Morse "-. ---" and reverse the letters.', options: ['NO', 'IN', 'ON'] },
    { q: 'Apply Atbash (A↔Z) to "CAT", then shift each resulting letter +1 forward.', options: ['YAH', 'XZG', 'ZBI'] },
    { q: 'Trace Python: s = 1; for i in range(2, 5): s *= i; print(s + 1). What prints?', options: ['24', '13', '25'] },
    { q: 'A rectangle’s length is twice its width. If its perimeter is 36 cm, what is its area?', options: ['64 cm²', '72 cm²', '48 cm²'] },
    { q: 'In Vigenère (A=0), decrypt ciphertext "K" (10) with key "D" (3).', options: ['H', 'G', 'I'] },
    { q: 'In a class of 40, 25 like Python, 22 like JS, and 5 like neither. How many like BOTH?', options: ['10', '15', '12'] },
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
      const res = await apiFetch(`/api/v1/team/checkpoints/${checkpointId}/bonus-quiz`, {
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
