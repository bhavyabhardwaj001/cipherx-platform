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
    { q: 'If you reverse the bits of 8-bit binary 00101100 (MSB↔LSB), what decimal value do you get?', options: ['44', '52', '26'] },
    { q: "An uppercase letter 'W' is shifted +7 in A–Z (wrapping Z→A). What letter results?", options: ['D', 'E', 'C'] },
    { q: 'What is the result of (0b10110 ^ 0b01101) in decimal?', options: ['23', '25', '27'] },
    { q: "In 8-bit two's complement, what decimal number does 11111010 represent?", options: ['-5', '-6', '-10'] },
    { q: 'How many distinct 8-bit bytes have an odd number of 1s (odd parity)?', options: ['64', '127', '128'] },
    { q: 'What is the remainder when 2^10 (1024) is divided by 13?', options: ['10', '9', '11'] },
    { q: 'If a Caesar cipher shifts letters by k = 19, what forward shift undoes it in A–Z?', options: ['9', '7', '17'] },
  ],
  'LAB-COMPLEX': [
    { q: 'Decode "... - .- .-." in International Morse, then reverse the word. What word results?', options: ['RATS', 'TARS', 'ARTS'] },
    { q: 'In 12 WPM Morse (PARIS standard, 100 ms dot), how long is a standard inter-word gap?', options: ['300 ms', '500 ms', '700 ms'] },
    { q: 'An IPv4 /26 subnet allows how many usable host addresses per subnet?', options: ['64', '62', '30'] },
    { q: "In RSA, if p = 5 and q = 11, what is Euler's totient φ(n)?", options: ['40', '55', '44'] },
    { q: 'In Base64 encoding, 3 raw bytes (24 bits) encode into how many Base64 characters?', options: ['3', '6', '4'] },
    { q: 'Which HTTP status code means the server understood the request but refuses to authorize it?', options: ['401', '403', '404'] },
    { q: 'A 750 Hz sine wave has approximately what period T?', options: ['1.33 ms', '0.75 ms', '7.50 ms'] },
  ],
  CANTEENS: [
    { q: 'Apply the Atbash mirror cipher (A↔Z) to "GATE". What ciphertext do you get?', options: ['TZGX', 'SZGV', 'TZGV'] },
    { q: 'In A1Z26 (A=1..Z=26) padded by +12, which letter does 27 represent?', options: ['N', 'O', 'P'] },
    { q: 'What is the multiplicative inverse of 3 modulo 26 (3x ≡ 1 mod 26)?', options: ['9', '11', '17'] },
    { q: "In an affine cipher E(x) = (5x + 8) mod 26 (with A=0), what is E('C')?", options: ['Q', 'R', 'S'] },
    { q: 'How many letters in the English alphabet map to themselves under Atbash?', options: ['1', '0', '2'] },
    { q: 'Which plaintext word produces the Atbash ciphertext "XIZHS"?', options: ['CRASH', 'CLASH', 'TRACK'] },
    { q: 'If you apply the Atbash cipher twice in a row to any string S, what results?', options: ['Reversed S', 'ROT13 of S', 'S unchanged'] },
  ],
  'ARCH-BLOCK': [
    { q: 'What is the next term in the sequence: 2, 6, 12, 20, 30, ?', options: ['40', '42', '44'] },
    { q: 'A 3×3×3 cube is painted on all 6 outer faces and cut into 27 unit cubes. How many have NO paint?', options: ['0', '6', '1'] },
    { q: 'A 3×3 grid has 5 built cells (≥1 per col) and col max heights [3, 2, 1]. Minimum possible sum of all 5 heights?', options: ['8', '7', '9'] },
    { q: 'How many diagonals does a convex octagon (8-sided polygon) have?', options: ['16', '20', '24'] },
    { q: 'What is the next term in the sequence: 3, 7, 15, 31, 63, ?', options: ['127', '125', '129'] },
    { q: 'How many edges does a regular tetrahedron have?', options: ['4', '8', '6'] },
    { q: 'A 2-bit Gray code begins 00, 01, 11, ?. What is the 4th code?', options: ['11', '10', '00'] },
  ],
  'AB-FRONT': [
    { q: 'In Python, what does [x for x in range(1, 10, 3)] evaluate to?', options: ['[1, 4, 7]', '[1, 4, 7, 10]', '[0, 3, 6, 9]'] },
    { q: 'In Python, what is the exact output of -7 % 4?', options: ['-3', '1', '3'] },
    { q: 'Starting at (R0, C0) in a 4×4 0-indexed matrix, 3 hops of (+2, +3) with wrap (% 4) land on:', options: ['(R1, C2)', '(R3, C3)', '(R2, C1)'] },
    { q: 'What is the worst-case time complexity of Quicksort on a sorted array using a first-element pivot?', options: ['O(n^2)', 'O(n log n)', 'O(log n)'] },
    { q: 'In Python, what does "CIPHERX"[::-2] evaluate to?', options: ['"XREPIC"', '"XHPC"', '"XHP"'] },
    { q: 'In Python, what does bool([]) or bool([False]) evaluate to?', options: ['False', 'TypeError', 'True'] },
    { q: 'If d = [4, 7, 2, 5], what is (d[0] * 1 + d[3]) % 10?', options: ['9', '1', '7'] },
  ],
  'OPEN-AUDI': [
    { q: 'Five buses A–E sit in Bays 1–5. If exactly two bays separate A and D, how many ordered bay pairs (A, D) exist?', options: ['2', '6', '4'] },
    { q: "In Vigenère decryption, if ciphertext is 'C' (2) and key is 'G' (6), what is the plaintext letter?", options: ['W', 'X', 'U'] },
    { q: 'In how many ways can 5 people sit in a row if two specific people MUST sit next to each other?', options: ['24', '48', '72'] },
    { q: "By De Morgan's Law, NOT (A AND B) is logically equivalent to:", options: ['(NOT A) AND (NOT B)', 'A XOR B', '(NOT A) OR (NOT B)'] },
    { q: 'In a 4-variable truth table, how many rows make (A ^ B ^ C ^ D) equal to 1?', options: ['8', '4', '15'] },
    { q: 'In Bays 1–5, E is in an even bay, B is immediately right of E, and B is not in Bay 5. Which bay is E in?', options: ['Bay 4', 'Bay 1', 'Bay 2'] },
    { q: 'If the logical implication (P → Q) is FALSE, what must the truth values of P and Q be?', options: ['P = True, Q = False', 'P = False, Q = True', 'P = False, Q = False'] },
  ],
  DEFAULT: [
    { q: 'What is 0x2F + 0b1010 in decimal?', options: ['55', '57', '59'] },
    { q: 'In International Morse code, which letter is "-.-."?', options: ['K', 'Q', 'C'] },
    { q: 'Under Atbash (A↔Z), what ciphertext does "KEY" produce?', options: ['PVB', 'OVB', 'PUC'] },
    { q: "In Vigenère encryption (A=0), plaintext 'T' (19) + key 'H' (7) mod 26 produces:", options: ['Z', 'B', 'A'] },
    { q: 'In Python, what does len({1, 2, 2, 3, 3, 3}) return?', options: ['6', '3', '1'] },
    { q: 'What is the remainder of 7^3 (343) divided by 5?', options: ['3', '2', '4'] },
    { q: 'How many 4-bit binary strings contain NO two consecutive 1s?', options: ['6', '7', '8'] },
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
