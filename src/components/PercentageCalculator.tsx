import { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  Check,
  Copy,
  Minus,
  RotateCcw,
} from 'lucide-react';
import { formatNumber } from '../utils/formatters';

type PercentageMode = 'of-number' | 'discount' | 'change' | 'part-of-whole';

interface ModeOption {
  id: PercentageMode;
  label: string;
  shortDesc: string;
}

const MODES: ModeOption[] = [
  {
    id: 'of-number',
    label: 'Percent of a number',
    shortDesc: 'Find X% of Y.',
  },
  {
    id: 'discount',
    label: 'Discount',
    shortDesc: 'Subtract a percentage discount from an original price.',
  },
  {
    id: 'change',
    label: 'Percentage change',
    shortDesc: 'Measure the increase or decrease from an old value to a new value.',
  },
  {
    id: 'part-of-whole',
    label: 'Part of a whole',
    shortDesc: 'Express X as a percentage of Y.',
  },
];

function parseNumericInput(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === '') return null;
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) return null;
  return parsed;
}

async function copyText(value: string): Promise<boolean> {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const el = document.createElement('textarea');
    el.value = value;
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}

export function PercentageCalculator() {
  const [mode, setMode] = useState<PercentageMode>('of-number');
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied'>('idle');
  const copyTimerRef = useRef<number | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Per-mode input strings so switching tabs preserves user work
  const [ofPercent, setOfPercent] = useState('15');
  const [ofTotal, setOfTotal] = useState('240');

  const [origPrice, setOrigPrice] = useState('120');
  const [discountPct, setDiscountPct] = useState('25');

  const [oldValue, setOldValue] = useState('80');
  const [newValue, setNewValue] = useState('100');

  const [partValue, setPartValue] = useState('45');
  const [wholeValue, setWholeValue] = useState('180');

  const result = useMemo(() => {
    if (mode === 'of-number') {
      const pct = parseNumericInput(ofPercent);
      const total = parseNumericInput(ofTotal);
      if (pct === null || total === null) {
        return {
          error: ofPercent.trim() === '' || ofTotal.trim() === ''
            ? 'Enter both a percentage and a number to calculate.'
            : 'Please enter valid numbers only.',
        };
      }
      const value = (pct / 100) * total;
      const formatted = formatNumber(value, 2);
      return {
        error: null,
        primaryLabel: `${formatNumber(pct, 2)}% of ${formatNumber(total, 2)}`,
        primaryValue: formatted,
        copyValue: formatted,
        formula: `${formatNumber(pct, 2)} ÷ 100 × ${formatNumber(total, 2)} = ${formatted}`,
        detail: null,
        direction: null,
        progressPct: null,
      };
    }

    if (mode === 'discount') {
      const price = parseNumericInput(origPrice);
      const pct = parseNumericInput(discountPct);
      if (price === null || pct === null) {
        return {
          error: origPrice.trim() === '' || discountPct.trim() === ''
            ? 'Enter both an original price and a discount percentage.'
            : 'Please enter valid numbers only.',
        };
      }
      if (price < 0) {
        return { error: 'Original price cannot be negative.' };
      }
      if (pct < 0 || pct > 100) {
        return { error: 'Discount percentage must be between 0% and 100%.' };
      }
      const savings = (pct / 100) * price;
      const finalPrice = price - savings;
      const formattedFinal = formatNumber(finalPrice, 2);
      const formattedSavings = formatNumber(savings, 2);
      return {
        error: null,
        primaryLabel: 'Final price after discount',
        primaryValue: formattedFinal,
        copyValue: formattedFinal,
        formula: `${formatNumber(price, 2)} − ${formattedSavings} = ${formattedFinal}`,
        detail: `Amount saved: ${formattedSavings} (${formatNumber(pct, 2)}% off)`,
        direction: null,
        progressPct: null,
      };
    }

    if (mode === 'change') {
      const oldNum = parseNumericInput(oldValue);
      const newNum = parseNumericInput(newValue);
      if (oldNum === null || newNum === null) {
        return {
          error: oldValue.trim() === '' || newValue.trim() === ''
            ? 'Enter both an old value and a new value.'
            : 'Please enter valid numbers only.',
        };
      }
      if (oldNum === 0) {
        return {
          error: 'Percentage change cannot be calculated when the old value is 0 (cannot divide by zero).',
        };
      }
      const diff = newNum - oldNum;
      const pctChange = (diff / Math.abs(oldNum)) * 100;
      const absFormatted = formatNumber(Math.abs(pctChange), 2);
      const direction = diff > 0 ? 'increase' : diff < 0 ? 'decrease' : 'flat';
      const signedPrefix = diff > 0 ? '+' : diff < 0 ? '−' : '';
      const primaryValue = `${signedPrefix}${absFormatted}%`;
      return {
        error: null,
        primaryLabel:
          direction === 'increase'
            ? 'Percentage increase'
            : direction === 'decrease'
              ? 'Percentage decrease'
              : 'No change',
        primaryValue,
        copyValue: primaryValue,
        formula: `(${formatNumber(newNum, 2)} − ${formatNumber(oldNum, 2)}) ÷ |${formatNumber(oldNum, 2)}| × 100 = ${primaryValue}`,
        detail: `Numeric difference: ${diff > 0 ? '+' : diff < 0 ? '−' : ''}${formatNumber(Math.abs(diff), 2)}`,
        direction,
        progressPct: null,
      };
    }

    // part-of-whole
    const part = parseNumericInput(partValue);
    const whole = parseNumericInput(wholeValue);
    if (part === null || whole === null) {
      return {
        error: partValue.trim() === '' || wholeValue.trim() === ''
          ? 'Enter both a part value and a whole value.'
          : 'Please enter valid numbers only.',
      };
    }
    if (whole === 0) {
      return {
        error: 'The whole value cannot be 0 (cannot divide by zero).',
      };
    }
    const pct = (part / whole) * 100;
    const formatted = `${formatNumber(pct, 2)}%`;
    return {
      error: null,
      primaryLabel: `${formatNumber(part, 2)} as a percentage of ${formatNumber(whole, 2)}`,
      primaryValue: formatted,
      copyValue: formatted,
      formula: `${formatNumber(part, 2)} ÷ ${formatNumber(whole, 2)} × 100 = ${formatted}`,
      detail: null,
      direction: null,
      progressPct: pct >= 0 && pct <= 100 ? pct : null,
    };
  }, [mode, ofPercent, ofTotal, origPrice, discountPct, oldValue, newValue, partValue, wholeValue]);

  const handleClearCurrent = () => {
    setCopyStatus('idle');
    if (mode === 'of-number') {
      setOfPercent('');
      setOfTotal('');
    } else if (mode === 'discount') {
      setOrigPrice('');
      setDiscountPct('');
    } else if (mode === 'change') {
      setOldValue('');
      setNewValue('');
    } else {
      setPartValue('');
      setWholeValue('');
    }
  };

  const handleCopy = async () => {
    if (!result || result.error || !result.copyValue) return;
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    const ok = await copyText(result.copyValue);
    if (ok) {
      setCopyStatus('copied');
      copyTimerRef.current = window.setTimeout(() => setCopyStatus('idle'), 2000);
    }
  };

  const handleTabKeyDown = (e: React.KeyboardEvent, index: number) => {
    let nextIndex = index;
    if (e.key === 'ArrowRight') nextIndex = (index + 1) % MODES.length;
    else if (e.key === 'ArrowLeft') nextIndex = (index - 1 + MODES.length) % MODES.length;
    else if (e.key === 'Home') nextIndex = 0;
    else if (e.key === 'End') nextIndex = MODES.length - 1;
    else return;

    e.preventDefault();
    setMode(MODES[nextIndex].id);
    setCopyStatus('idle');
    tabRefs.current[nextIndex]?.focus();
  };

  const activeModeMeta = MODES.find((m) => m.id === mode) ?? MODES[0];

  return (
    <div className="space-y-8">
      <section
        aria-label="Percentage calculator"
        className="overflow-hidden rounded-xl border border-[#E2E6EC] bg-white"
      >
        {/* Mode selector tab bar */}
        <div className="border-b border-[#E2E6EC] bg-[#FAFBFC] p-2">
          <div
            role="tablist"
            aria-label="Percentage calculation modes"
            className="grid grid-cols-1 gap-1 sm:grid-cols-2 lg:grid-cols-4"
          >
            {MODES.map((m, idx) => {
              const isSelected = m.id === mode;
              return (
                <button
                  key={m.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => {
                    setMode(m.id);
                    setCopyStatus('idle');
                  }}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`min-h-[42px] cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
                    isSelected
                      ? 'bg-white text-[#1D4ED8] shadow-[0_1px_2px_rgba(17,24,39,0.06)] ring-1 ring-[#E2E6EC]'
                      : 'text-[#4B5563] hover:bg-white/60 hover:text-[#111827]'
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Inputs + Result */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="p-5 sm:p-6 lg:col-span-6 lg:border-r lg:border-[#E2E6EC]">
            <p className="mb-5 text-sm text-[#6B7280]">{activeModeMeta.shortDesc}</p>

            {mode === 'of-number' && (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="pct-x" className="block text-sm font-medium text-[#374151]">
                    Percentage (%)
                  </label>
                  <input
                    id="pct-x"
                    type="number"
                    step="any"
                    inputMode="decimal"
                    value={ofPercent}
                    onChange={(e) => setOfPercent(e.target.value)}
                    placeholder="15"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2 font-mono text-[15px] text-[#111827] tabular-nums focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                  />
                </div>
                <div>
                  <label htmlFor="pct-y" className="block text-sm font-medium text-[#374151]">
                    Number (Y)
                  </label>
                  <input
                    id="pct-y"
                    type="number"
                    step="any"
                    inputMode="decimal"
                    value={ofTotal}
                    onChange={(e) => setOfTotal(e.target.value)}
                    placeholder="240"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2 font-mono text-[15px] text-[#111827] tabular-nums focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                  />
                </div>
              </div>
            )}

            {mode === 'discount' && (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="disc-price" className="block text-sm font-medium text-[#374151]">
                    Original price
                  </label>
                  <input
                    id="disc-price"
                    type="number"
                    min={0}
                    step="any"
                    inputMode="decimal"
                    value={origPrice}
                    onChange={(e) => setOrigPrice(e.target.value)}
                    placeholder="120"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2 font-mono text-[15px] text-[#111827] tabular-nums focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                  />
                </div>
                <div>
                  <label htmlFor="disc-pct" className="block text-sm font-medium text-[#374151]">
                    Discount (%)
                  </label>
                  <input
                    id="disc-pct"
                    type="number"
                    min={0}
                    max={100}
                    step="any"
                    inputMode="decimal"
                    value={discountPct}
                    onChange={(e) => setDiscountPct(e.target.value)}
                    placeholder="25"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2 font-mono text-[15px] text-[#111827] tabular-nums focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                  />
                </div>
              </div>
            )}

            {mode === 'change' && (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="chg-old" className="block text-sm font-medium text-[#374151]">
                    Old value
                  </label>
                  <input
                    id="chg-old"
                    type="number"
                    step="any"
                    inputMode="decimal"
                    value={oldValue}
                    onChange={(e) => setOldValue(e.target.value)}
                    placeholder="80"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2 font-mono text-[15px] text-[#111827] tabular-nums focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                  />
                </div>
                <div>
                  <label htmlFor="chg-new" className="block text-sm font-medium text-[#374151]">
                    New value
                  </label>
                  <input
                    id="chg-new"
                    type="number"
                    step="any"
                    inputMode="decimal"
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    placeholder="100"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2 font-mono text-[15px] text-[#111827] tabular-nums focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                  />
                </div>
              </div>
            )}

            {mode === 'part-of-whole' && (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="part-x" className="block text-sm font-medium text-[#374151]">
                    Part (X)
                  </label>
                  <input
                    id="part-x"
                    type="number"
                    step="any"
                    inputMode="decimal"
                    value={partValue}
                    onChange={(e) => setPartValue(e.target.value)}
                    placeholder="45"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2 font-mono text-[15px] text-[#111827] tabular-nums focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                  />
                </div>
                <div>
                  <label htmlFor="part-y" className="block text-sm font-medium text-[#374151]">
                    Whole (Y)
                  </label>
                  <input
                    id="part-y"
                    type="number"
                    step="any"
                    inputMode="decimal"
                    value={wholeValue}
                    onChange={(e) => setWholeValue(e.target.value)}
                    placeholder="180"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2 font-mono text-[15px] text-[#111827] tabular-nums focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                  />
                </div>
              </div>
            )}

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#EEF0F4] pt-4">
              <p className="text-xs text-[#6B7280]">
                Results are rounded to at most two decimal places.
              </p>
              <button
                type="button"
                onClick={handleClearCurrent}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2 text-sm font-medium text-[#374151] transition-colors hover:bg-[#F9FAFB] hover:text-[#111827] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Clear
              </button>
            </div>
          </div>

          {/* Results pane */}
          <div
            role="tabpanel"
            aria-live="polite"
            className="flex flex-col justify-between border-t border-[#E2E6EC] bg-[#FAFBFC] p-5 sm:p-6 lg:col-span-6 lg:border-t-0"
          >
            {result.error ? (
              <div role="alert" className="my-auto flex items-start gap-3 py-6 text-[#B91C1C]">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold">Cannot calculate yet</p>
                  <p className="mt-1 text-sm text-[#7F1D1D]">{result.error}</p>
                </div>
              </div>
            ) : (
              <div className="flex h-full flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#6B7280]">
                    {result.direction === 'increase' && (
                      <ArrowUpRight className="h-4 w-4 text-[#047857]" aria-hidden="true" />
                    )}
                    {result.direction === 'decrease' && (
                      <ArrowDownRight className="h-4 w-4 text-[#B91C1C]" aria-hidden="true" />
                    )}
                    {result.direction === 'flat' && (
                      <Minus className="h-4 w-4 text-[#6B7280]" aria-hidden="true" />
                    )}
                    <span>{result.primaryLabel}</span>
                  </div>

                  <p
                    className={`font-mono text-4xl font-semibold tracking-tight tabular-nums ${
                      result.direction === 'increase'
                        ? 'text-[#047857]'
                        : result.direction === 'decrease'
                          ? 'text-[#B91C1C]'
                          : 'text-[#111827]'
                    }`}
                  >
                    {result.primaryValue}
                  </p>

                  {result.detail && (
                    <p className="text-sm font-medium text-[#374151] tabular-nums">
                      {result.detail}
                    </p>
                  )}

                  {result.progressPct !== null && (
                    <div className="pt-1">
                      <div
                        aria-hidden="true"
                        className="h-2.5 w-full overflow-hidden rounded-full bg-[#E5E7EB]"
                      >
                        <div
                          className="h-full bg-[#1D4ED8]"
                          style={{ width: `${result.progressPct}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="border-t border-[#E6E9EF] pt-3">
                    <p className="text-xs text-[#6B7280]">Formula used</p>
                    <p className="mt-1 font-mono text-sm text-[#374151] tabular-nums">
                      {result.formula}
                    </p>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
                  >
                    {copyStatus === 'copied' ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        Copy result
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Explanatory guide */}
      <section className="max-w-3xl space-y-3 text-sm leading-relaxed text-[#4B5563]">
        <h2 className="text-base font-semibold text-[#111827]">Quick guide to percentage formulas</h2>
        <p>
          Prices and quantities are deliberately currency-neutral so the same inputs work whether
          you calculate in dollars, pounds, or plain units. Your inputs stay saved in memory while
          you switch between the four calculation modes during your visit.
        </p>
        <p>
          Note that percentage change uses the old value as the starting baseline, so dividing by
          zero is undefined and shows an explanation instead of an error code.
        </p>
      </section>
    </div>
  );
}
