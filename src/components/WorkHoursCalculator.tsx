import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, RotateCcw, TrendingDown, TrendingUp } from 'lucide-react';
import { formatDecimalHours, formatDuration } from '../utils/formatters';

function parseTimeToMinutes(time: string): number | null {
  if (!time) return null;
  const parts = time.split(':');
  if (parts.length !== 2) return null;
  const hours = Number(parts[0]);
  const minutes = Number(parts[1]);
  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return null;
  }
  return hours * 60 + minutes;
}

const DEFAULT_START = '09:00';
const DEFAULT_END = '17:30';
const DEFAULT_BREAK = '30';
const DEFAULT_TARGET = '8';

type WorkHoursResult =
  | { ok: false; error: string }
  | {
      ok: true;
      isOvernight: boolean;
      isSameTime: boolean;
      elapsedMins: number;
      breakMins: number;
      targetMins: number;
      netMins: number;
      diffMins: number;
      workShare: number;
      breakShare: number;
    };

export function WorkHoursCalculator() {
  const [startTime, setStartTime] = useState(DEFAULT_START);
  const [endTime, setEndTime] = useState(DEFAULT_END);
  const [breakInput, setBreakInput] = useState(DEFAULT_BREAK);
  const [targetInput, setTargetInput] = useState(DEFAULT_TARGET);

  const calculation = useMemo((): WorkHoursResult => {
    const startMins = parseTimeToMinutes(startTime);
    const endMins = parseTimeToMinutes(endTime);

    if (startMins === null || endMins === null) {
      return {
        ok: false,
        error: 'Enter both a start time and an end time to calculate your shift.',
      };
    }

    const rawBreak = breakInput.trim() === '' ? 0 : Number(breakInput);
    if (!Number.isFinite(rawBreak) || rawBreak < 0) {
      return {
        ok: false,
        error: 'Unpaid break minutes must be 0 or a positive number.',
      };
    }
    const breakMins = Math.round(rawBreak);

    const rawTarget = targetInput.trim() === '' ? 0 : Number(targetInput);
    if (!Number.isFinite(rawTarget) || rawTarget < 0 || rawTarget > 24) {
      return {
        ok: false,
        error: 'Daily target hours must be between 0 and 24.',
      };
    }
    const targetMins = Math.round(rawTarget * 60);

    const isOvernight = endMins < startMins;
    const isSameTime = endMins === startMins;
    const elapsedMins = isOvernight ? 24 * 60 - startMins + endMins : endMins - startMins;

    if (breakMins > elapsedMins) {
      return {
        ok: false,
        error: `Unpaid break (${formatDuration(breakMins)}) cannot be longer than the elapsed shift (${formatDuration(elapsedMins)}).`,
      };
    }

    const netMins = elapsedMins - breakMins;
    const diffMins = netMins - targetMins;
    const workShare = elapsedMins > 0 ? (netMins / elapsedMins) * 100 : 0;
    const breakShare = elapsedMins > 0 ? (breakMins / elapsedMins) * 100 : 0;

    return {
      ok: true,
      isOvernight,
      isSameTime,
      elapsedMins,
      breakMins,
      targetMins,
      netMins,
      diffMins,
      workShare,
      breakShare,
    };
  }, [startTime, endTime, breakInput, targetInput]);

  const handleReset = () => {
    setStartTime(DEFAULT_START);
    setEndTime(DEFAULT_END);
    setBreakInput(DEFAULT_BREAK);
    setTargetInput(DEFAULT_TARGET);
  };

  return (
    <div className="space-y-8">
      <section
        aria-label="Work hours calculator"
        className="overflow-hidden rounded-xl border border-[#E2E6EC] bg-white"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Inputs column */}
          <div className="p-5 sm:p-6 lg:col-span-6 lg:border-r lg:border-[#E2E6EC]">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="work-start-time"
                  className="block text-sm font-medium text-[#374151]"
                >
                  Start time
                </label>
                <input
                  id="work-start-time"
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2 font-mono text-[15px] text-[#111827] tabular-nums transition-colors focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="work-end-time"
                  className="block text-sm font-medium text-[#374151]"
                >
                  End time
                </label>
                <input
                  id="work-end-time"
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2 font-mono text-[15px] text-[#111827] tabular-nums transition-colors focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="work-break-minutes"
                  className="block text-sm font-medium text-[#374151]"
                >
                  Unpaid break (minutes)
                </label>
                <input
                  id="work-break-minutes"
                  type="number"
                  min={0}
                  step={1}
                  inputMode="numeric"
                  value={breakInput}
                  onChange={(e) => setBreakInput(e.target.value)}
                  placeholder="0"
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2 font-mono text-[15px] text-[#111827] tabular-nums transition-colors focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="work-daily-target"
                  className="block text-sm font-medium text-[#374151]"
                >
                  Daily target (hours)
                </label>
                <input
                  id="work-daily-target"
                  type="number"
                  min={0}
                  max={24}
                  step={0.25}
                  inputMode="decimal"
                  value={targetInput}
                  onChange={(e) => setTargetInput(e.target.value)}
                  placeholder="8"
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2 font-mono text-[15px] text-[#111827] tabular-nums transition-colors focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#EEF0F4] pt-4">
              <p className="text-xs text-[#6B7280]">
                End times earlier than start times roll over to the next day.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2 text-sm font-medium text-[#374151] transition-colors hover:bg-[#F9FAFB] hover:text-[#111827] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reset
              </button>
            </div>
          </div>

          {/* Results column */}
          <div
            aria-live="polite"
            className="flex flex-col justify-between border-t border-[#E2E6EC] bg-[#FAFBFC] p-5 sm:p-6 lg:col-span-6 lg:border-t-0"
          >
            {!calculation.ok ? (
              <div role="alert" className="my-auto flex items-start gap-3 py-6 text-[#B91C1C]">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold">Check your shift entries</p>
                  <p className="mt-1 text-sm text-[#7F1D1D]">{calculation.error}</p>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Primary readout */}
                <div>
                  <p className="text-xs font-medium text-[#6B7280]">Net working time</p>
                  <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-mono text-4xl font-semibold tracking-tight text-[#111827] tabular-nums">
                      {formatDuration(calculation.netMins)}
                    </span>
                    <span className="font-mono text-sm text-[#6B7280] tabular-nums">
                      ({formatDecimalHours(calculation.netMins)})
                    </span>
                  </div>
                  {calculation.isOvernight && (
                    <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#1D4ED8]">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      Overnight shift — interpreted as ending the following day.
                    </p>
                  )}
                  {calculation.isSameTime && (
                    <p className="mt-2 text-xs text-[#6B7280]">
                      Start and end times are identical, giving 0 min elapsed shift time.
                    </p>
                  )}
                </div>

                {/* Shift summary rows */}
                <dl className="divide-y divide-[#E6E9EF] border-y border-[#E6E9EF] text-sm">
                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-[#4B5563]">Elapsed shift duration</dt>
                    <dd className="font-mono font-medium text-[#111827] tabular-nums">
                      {formatDuration(calculation.elapsedMins)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-[#4B5563]">Unpaid break deducted</dt>
                    <dd className="font-mono font-medium text-[#111827] tabular-nums">
                      {calculation.breakMins > 0 ? `−${formatDuration(calculation.breakMins)}` : '0 min'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-[#4B5563]">Daily target</dt>
                    <dd className="font-mono font-medium text-[#111827] tabular-nums">
                      {formatDuration(calculation.targetMins)}
                    </dd>
                  </div>
                </dl>

                {/* Target comparison */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  {calculation.diffMins > 0 ? (
                    <>
                      <span className="inline-flex items-center gap-2 text-sm font-medium text-[#047857]">
                        <TrendingUp className="h-4 w-4" aria-hidden="true" />
                        Overtime above target
                      </span>
                      <span className="font-mono text-base font-semibold text-[#047857] tabular-nums">
                        +{formatDuration(calculation.diffMins)} ({formatDecimalHours(calculation.diffMins)})
                      </span>
                    </>
                  ) : calculation.diffMins < 0 ? (
                    <>
                      <span className="inline-flex items-center gap-2 text-sm font-medium text-[#B45309]">
                        <TrendingDown className="h-4 w-4" aria-hidden="true" />
                        Remaining below target
                      </span>
                      <span className="font-mono text-base font-semibold text-[#B45309] tabular-nums">
                        {formatDuration(calculation.diffMins)} remaining ({formatDecimalHours(Math.abs(calculation.diffMins))})
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="inline-flex items-center gap-2 text-sm font-medium text-[#047857]">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        Daily target met
                      </span>
                      <span className="font-mono text-base font-semibold text-[#047857] tabular-nums">
                        0 min difference
                      </span>
                    </>
                  )}
                </div>

                {/* Proportional bar */}
                {calculation.elapsedMins > 0 && (
                  <div>
                    <div
                      aria-hidden="true"
                      className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#E5E7EB]"
                    >
                      <div
                        className="h-full bg-[#1D4ED8]"
                        style={{ width: `${calculation.workShare}%` }}
                      />
                      <div
                        className="h-full bg-[#CBD5E1]"
                        style={{ width: `${calculation.breakShare}%` }}
                      />
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6B7280] tabular-nums">
                      <span>Working time: {calculation.workShare.toFixed(1)}%</span>
                      <span aria-hidden="true">·</span>
                      <span>Unpaid break: {calculation.breakShare.toFixed(1)}%</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Explanatory guide */}
      <section className="max-w-3xl space-y-3 text-sm leading-relaxed text-[#4B5563]">
        <h2 className="text-base font-semibold text-[#111827]">Tips for timesheets and night shifts</h2>
        <p>
          Net working time is your elapsed shift duration minus any unpaid break. Decimal hours
          (for example, <span className="font-mono tabular-nums">7.50 hrs</span> for 7 hr 30 min)
          are shown alongside hours and minutes to make payroll and invoicing entries easier.
        </p>
        <p>
          If your shift crosses midnight — such as <span className="font-mono tabular-nums">22:00</span> to{' '}
          <span className="font-mono tabular-nums">06:30</span> — the calculator automatically treats the
          end time as the next calendar day. This tool avoids region-specific overtime rules and
          simply compares your net hours against the daily target you choose.
        </p>
      </section>
    </div>
  );
}
