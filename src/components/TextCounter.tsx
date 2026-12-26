import { useMemo, useRef, useState } from 'react';
import { AlertCircle, Check, Copy, RotateCcw } from 'lucide-react';
import { formatNumber, formatReadingTime } from '../utils/formatters';

const SOCIAL_LIMIT = 280;

function countSentences(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;

  // Mask decimal numbers (e.g. 3.14) and ellipses (...) so they don't split sentences falsely.
  const normalized = trimmed
    .replace(/(\d)\.(\d)/g, '$1_$2')
    .replace(/\.{2,}/g, '…');

  const matches = normalized.split(/[.!?]+/).filter((part) => /[A-Za-z0-9]/.test(part));
  if (matches.length === 0) {
    return /\S/.test(trimmed) ? 1 : 0;
  }
  return matches.length;
}

function analyzeText(text: string) {
  const characters = text.length;
  const charactersNoSpaces = text.replace(/\s/g, '').length;
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
  const paragraphs = trimmed
    ? trimmed.split(/\r?\n+/).filter((line) => line.trim().length > 0).length
    : 0;
  const sentences = countSentences(text);
  const readingTime = formatReadingTime(words);

  return {
    words,
    characters,
    charactersNoSpaces,
    sentences,
    paragraphs,
    readingTime,
  };
}

async function copyToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function TextCounter() {
  const [text, setText] = useState('');
  const [showSocialLimit, setShowSocialLimit] = useState(true);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const copyTimerRef = useRef<number | null>(null);

  const stats = useMemo(() => analyzeText(text), [text]);
  const remaining = SOCIAL_LIMIT - stats.characters;
  const isOverLimit = remaining < 0;
  const progressPct = Math.min(100, (stats.characters / SOCIAL_LIMIT) * 100);

  const handleCopy = async () => {
    if (!text) return;
    if (copyTimerRef.current) {
      window.clearTimeout(copyTimerRef.current);
    }
    const success = await copyToClipboard(text);
    setCopyStatus(success ? 'copied' : 'error');
    copyTimerRef.current = window.setTimeout(() => {
      setCopyStatus('idle');
    }, 2000);
  };

  const handleClear = () => {
    setText('');
    setCopyStatus('idle');
    textareaRef.current?.focus();
  };

  return (
    <div className="space-y-8">
      {/* Main tool panel */}
      <section
        aria-label="Text counter tool"
        className="overflow-hidden rounded-xl border border-[#E2E6EC] bg-white"
      >
        {/* Live metrics band */}
        <div
          aria-live="polite"
          className="grid grid-cols-2 divide-y divide-[#EEF0F4] border-b border-[#E2E6EC] sm:grid-cols-3 lg:grid-cols-6 lg:divide-x lg:divide-y-0"
        >
          <div className="px-4 py-4 sm:px-5">
            <p className="text-xs font-medium text-[#6B7280]">Words</p>
            <p className="mt-1 font-mono text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              {formatNumber(stats.words, 0)}
            </p>
          </div>
          <div className="border-l border-[#EEF0F4] px-4 py-4 sm:px-5">
            <p className="text-xs font-medium text-[#6B7280]">Characters</p>
            <p className="mt-1 font-mono text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              {formatNumber(stats.characters, 0)}
            </p>
          </div>
          <div className="px-4 py-4 sm:border-l sm:border-[#EEF0F4] sm:px-5">
            <p className="text-xs font-medium text-[#6B7280]">No spaces</p>
            <p className="mt-1 font-mono text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              {formatNumber(stats.charactersNoSpaces, 0)}
            </p>
          </div>
          <div className="border-l border-[#EEF0F4] px-4 py-4 sm:border-l-0 sm:px-5 lg:border-l">
            <p className="text-xs font-medium text-[#6B7280]">Sentences</p>
            <p className="mt-1 font-mono text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              {formatNumber(stats.sentences, 0)}
            </p>
          </div>
          <div className="px-4 py-4 sm:border-l sm:border-[#EEF0F4] sm:px-5">
            <p className="text-xs font-medium text-[#6B7280]">Paragraphs</p>
            <p className="mt-1 font-mono text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              {formatNumber(stats.paragraphs, 0)}
            </p>
          </div>
          <div className="border-l border-[#EEF0F4] px-4 py-4 sm:px-5">
            <p className="text-xs font-medium text-[#6B7280]">Reading time</p>
            <p className="mt-1 font-mono text-lg font-semibold tracking-tight text-[#111827] tabular-nums sm:text-xl sm:leading-8">
              {stats.readingTime}
            </p>
          </div>
        </div>

        {/* Input area */}
        <div className="p-4 sm:p-6">
          <div className="mb-2 flex items-center justify-between gap-4">
            <label
              htmlFor="text-counter-input"
              className="text-sm font-medium text-[#374151]"
            >
              Your text
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#4B5563] select-none">
              <input
                type="checkbox"
                checked={showSocialLimit}
                onChange={(e) => setShowSocialLimit(e.target.checked)}
                className="h-4 w-4 cursor-pointer rounded border-[#D1D5DB]"
              />
              <span>280-character reference</span>
            </label>
          </div>

          <textarea
            ref={textareaRef}
            id="text-counter-input"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (copyStatus !== 'idle') setCopyStatus('idle');
            }}
            placeholder="Start typing or paste your text here..."
            rows={10}
            className="w-full resize-y rounded-lg border border-[#D1D5DB] bg-white px-4 py-3 text-[15px] leading-relaxed text-[#111827] placeholder:text-[#9CA3AF] transition-colors focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
          />

          {/* Optional 280-character social post reference */}
          {showSocialLimit && (
            <div className="mt-4 pt-4 border-t border-[#EEF0F4]">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-medium text-[#374151]">
                  Short social post reference
                </span>
                <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
                  <span className="text-[#4B5563]">
                    {formatNumber(stats.characters, 0)} / {SOCIAL_LIMIT} characters
                  </span>
                  <span aria-hidden="true" className="text-[#D1D5DB]">
                    ·
                  </span>
                  {isOverLimit ? (
                    <span className="inline-flex items-center gap-1 font-medium text-[#B91C1C]">
                      <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatNumber(Math.abs(remaining), 0)} over limit
                    </span>
                  ) : (
                    <span className="text-[#047857] font-medium">
                      {formatNumber(remaining, 0)} remaining
                    </span>
                  )}
                </div>
              </div>
              <div
                role="progressbar"
                aria-valuenow={stats.characters}
                aria-valuemin={0}
                aria-valuemax={SOCIAL_LIMIT}
                aria-label="Character usage out of 280"
                className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EEF0F4]"
              >
                <div
                  className={`h-full transition-colors duration-150 ${
                    isOverLimit
                      ? 'bg-[#B91C1C]'
                      : stats.characters >= 240
                        ? 'bg-[#B45309]'
                        : 'bg-[#1D4ED8]'
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-[#6B7280]">
                Provided as a general 280-character guide; social platform limits can change over time.
              </p>
            </div>
          )}

          {/* Action bar */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#EEF0F4]">
            <p className="text-xs text-[#6B7280]">
              Reading time is an estimate based on 200 words per minute.
            </p>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleClear}
                disabled={!text}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-[#D1D5DB] bg-white px-4 py-2 text-sm font-medium text-[#374151] transition-colors hover:bg-[#F9FAFB] hover:text-[#111827] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Clear text
              </button>
              <button
                type="button"
                onClick={handleCopy}
                disabled={!text}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
              >
                {copyStatus === 'copied' ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Copy text
                  </>
                )}
              </button>
            </div>
          </div>

          {copyStatus === 'error' && (
            <p role="alert" className="mt-2 text-right text-xs text-[#B91C1C]">
              Could not copy automatically. Select the text and copy with your keyboard shortcut.
            </p>
          )}
        </div>
      </section>

      {/* Concise explanatory content */}
      <section className="max-w-3xl space-y-3 text-sm leading-relaxed text-[#4B5563]">
        <h2 className="text-base font-semibold text-[#111827]">How counts are calculated</h2>
        <p>
          Words are separated by spaces or line breaks. Character counts include punctuation,
          symbols, and line breaks, while the no-spaces figure removes all whitespace. Sentences are
          estimated using sentence-ending punctuation marks (full stops, question marks, and
          exclamation marks), ignoring decimal numbers and ellipses.
        </p>
        <p>
          Everything happens inside your browser tab memory. Your drafts are never sent to a server
          or saved to an account, so clearing the text or closing the page removes it immediately.
        </p>
      </section>
    </div>
  );
}
