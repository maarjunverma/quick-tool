import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Download,
  Image as ImageIcon,
  Trash2,
  Upload,
} from 'lucide-react';
import { buildCompressedFilename, formatBytes } from '../utils/formatters';

type OutputFormat = 'image/jpeg' | 'image/webp' | 'image/png';

const ACCEPTED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

const FORMAT_OPTIONS: { mime: OutputFormat; label: string; lossy: boolean }[] = [
  { mime: 'image/jpeg', label: 'JPEG', lossy: true },
  { mime: 'image/webp', label: 'WebP', lossy: true },
  { mime: 'image/png', label: 'PNG', lossy: false },
];

interface SourceImage {
  file: File;
  url: string;
  width: number;
  height: number;
}

interface CompressedImage {
  blob: Blob;
  url: string;
  width: number;
  height: number;
  mimeType: OutputFormat;
}

function getReadableFormat(mime: string): string {
  if (mime === 'image/jpeg') return 'JPEG';
  if (mime === 'image/webp') return 'WebP';
  if (mime === 'image/png') return 'PNG';
  return mime || 'Unknown';
}

export function ImageCompressor() {
  const [source, setSource] = useState<SourceImage | null>(null);
  const [compressed, setCompressed] = useState<CompressedImage | null>(null);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('image/webp');
  const [quality, setQuality] = useState<number>(80);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const sourceUrlRef = useRef<string | null>(null);
  const compressedUrlRef = useRef<string | null>(null);
  const imgElementRef = useRef<HTMLImageElement | null>(null);
  const compressionRunRef = useRef(0);

  const revokeSourceUrl = useCallback(() => {
    if (sourceUrlRef.current) {
      URL.revokeObjectURL(sourceUrlRef.current);
      sourceUrlRef.current = null;
    }
  }, []);

  const revokeCompressedUrl = useCallback(() => {
    if (compressedUrlRef.current) {
      URL.revokeObjectURL(compressedUrlRef.current);
      compressedUrlRef.current = null;
    }
  }, []);

  // Revoke any temporary object URLs on unmount to release browser memory
  useEffect(() => {
    return () => {
      revokeSourceUrl();
      revokeCompressedUrl();
    };
  }, [revokeSourceUrl, revokeCompressedUrl]);

  const runCompression = useCallback(
    (img: HTMLImageElement, format: OutputFormat, qualityPct: number) => {
      const runId = ++compressionRunRef.current;
      setIsProcessing(true);
      setError(null);

      // Yield briefly so processing state paints before synchronous canvas encode
      window.setTimeout(() => {
        if (runId !== compressionRunRef.current) return;
        try {
          const width = img.naturalWidth;
          const height = img.naturalHeight;
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            setIsProcessing(false);
            setError('Your browser could not create an image canvas for compression.');
            return;
          }

          // JPEG does not support transparency, so fill white instead of black.
          if (format === 'image/jpeg') {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, width, height);
          }

          ctx.drawImage(img, 0, 0, width, height);

          const encodedQuality = format === 'image/png' ? undefined : qualityPct / 100;
          canvas.toBlob(
            (blob) => {
              if (runId !== compressionRunRef.current) return;
              if (!blob) {
                setIsProcessing(false);
                setError(
                  `Could not export as ${getReadableFormat(format)}. Try selecting JPEG or PNG instead.`,
                );
                return;
              }
              revokeCompressedUrl();
              const nextUrl = URL.createObjectURL(blob);
              compressedUrlRef.current = nextUrl;
              setCompressed({
                blob,
                url: nextUrl,
                width,
                height,
                mimeType: format,
              });
              setIsProcessing(false);
            },
            format,
            encodedQuality,
          );
        } catch {
          if (runId !== compressionRunRef.current) return;
          setIsProcessing(false);
          setError('Unable to process this image in browser memory. Try a smaller file.');
        }
      }, 20);
    },
    [revokeCompressedUrl],
  );

  // Re-run compression when user changes output format or quality slider
  useEffect(() => {
    if (!source || !imgElementRef.current) return;
    const timer = window.setTimeout(() => {
      if (imgElementRef.current) {
        runCompression(imgElementRef.current, outputFormat, quality);
      }
    }, 100);
    return () => window.clearTimeout(timer);
  }, [source, outputFormat, quality, runCompression]);

  const handleFileSelected = useCallback(
    (file: File) => {
      setError(null);

      if (!ACCEPTED_TYPES.has(file.type)) {
        if (file.type === 'image/gif') {
          setError(
            'GIF files are not supported. Animated images are out of scope — please choose a static JPG, PNG, or WebP file.',
          );
        } else {
          setError(
            `Unsupported file format (${file.type || 'unknown'}). Please choose a JPG, PNG, or WebP image.`,
          );
        }
        return;
      }

      if (file.size > MAX_FILE_SIZE_BYTES) {
        setError(
          `File is ${formatBytes(file.size)}, which exceeds the 15 MB limit. Please select a smaller image.`,
        );
        return;
      }

      if (file.size === 0) {
        setError('This file is empty and cannot be compressed.');
        return;
      }

      const tempUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        if (img.naturalWidth === 0 || img.naturalHeight === 0) {
          URL.revokeObjectURL(tempUrl);
          setError('This image appears to be corrupt or unreadable.');
          return;
        }
        revokeSourceUrl();
        revokeCompressedUrl();
        sourceUrlRef.current = tempUrl;
        imgElementRef.current = img;

        // Pick a sensible default output format based on the source file
        const initialFormat: OutputFormat =
          file.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp';
        setOutputFormat(initialFormat);
        setCompressed(null);
        setSource({
          file,
          url: tempUrl,
          width: img.naturalWidth,
          height: img.naturalHeight,
        });
      };
      img.onerror = () => {
        URL.revokeObjectURL(tempUrl);
        setError('Could not decode this image. It may be corrupt or in an unsupported encoding.');
      };
      img.src = tempUrl;
    },
    [revokeCompressedUrl, revokeSourceUrl],
  );

  const handleRemoveImage = () => {
    compressionRunRef.current += 1;
    revokeSourceUrl();
    revokeCompressedUrl();
    imgElementRef.current = null;
    setSource(null);
    setCompressed(null);
    setError(null);
    setIsProcessing(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDownload = () => {
    if (!source || !compressed) return;
    const filename = buildCompressedFilename(source.file.name, compressed.mimeType);
    const link = document.createElement('a');
    link.href = compressed.url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelected(file);
    }
  };

  const isLossy = outputFormat !== 'image/png';
  const sizeDiff = source && compressed ? compressed.blob.size - source.file.size : 0;
  const pctDiff =
    source && compressed && source.file.size > 0
      ? (Math.abs(sizeDiff) / source.file.size) * 100
      : 0;

  return (
    <div className="space-y-8">
      <section
        aria-label="Image compressor tool"
        className="overflow-hidden rounded-xl border border-[#E2E6EC] bg-white"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          aria-label="Choose an image file"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFileSelected(file);
            e.target.value = '';
          }}
        />

        {/* Error banner */}
        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 border-b border-[#FECACA] bg-[#FEF2F2] px-5 py-3.5 text-sm text-[#991B1B]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C1C]" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {!source ? (
          /* Empty drop zone */
          <div className="p-5 sm:p-8">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-14 text-center transition-colors duration-150 ${
                isDragging
                  ? 'border-[#1D4ED8] bg-[#EFF6FF]'
                  : 'border-[#CBD5E1] bg-[#FAFBFC] hover:border-[#94A3B8]'
              }`}
            >
              <Upload
                className={`h-8 w-8 ${isDragging ? 'text-[#1D4ED8]' : 'text-[#6B7280]'}`}
                aria-hidden="true"
              />
              <p className="mt-4 text-base font-semibold text-[#111827]">
                Drop an image here, or choose a file
              </p>
              <p className="mt-1.5 text-sm text-[#6B7280]">
                Supports JPG, PNG, and WebP up to 15 MB. Processed entirely in your browser.
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-6 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
              >
                <ImageIcon className="h-4 w-4" aria-hidden="true" />
                Choose image
              </button>
            </div>
          </div>
        ) : (
          <div>
            {/* Controls toolbar */}
            <div className="border-b border-[#E2E6EC] p-5 sm:p-6">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-end">
                {/* Format selector */}
                <div className="md:col-span-5">
                  <span className="block text-sm font-medium text-[#374151]">Output format</span>
                  <div
                    role="group"
                    aria-label="Output image format"
                    className="mt-2 inline-flex w-full rounded-lg bg-[#F1F3F6] p-1 sm:w-auto"
                  >
                    {FORMAT_OPTIONS.map((opt) => {
                      const active = outputFormat === opt.mime;
                      return (
                        <button
                          key={opt.mime}
                          type="button"
                          onClick={() => setOutputFormat(opt.mime)}
                          className={`min-h-[38px] flex-1 cursor-pointer whitespace-nowrap rounded-md px-4 py-1.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] sm:flex-none ${
                            active
                              ? 'bg-white text-[#1D4ED8] shadow-[0_1px_2px_rgba(17,24,39,0.06)]'
                              : 'text-[#4B5563] hover:text-[#111827]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Quality slider */}
                <div className="md:col-span-7">
                  {isLossy ? (
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="image-quality-slider"
                          className="text-sm font-medium text-[#374151]"
                        >
                          Quality
                        </label>
                        <span className="font-mono text-sm font-semibold text-[#111827] tabular-nums">
                          {quality}%
                        </span>
                      </div>
                      <input
                        id="image-quality-slider"
                        type="range"
                        min={1}
                        max={100}
                        step={1}
                        value={quality}
                        onChange={(e) => setQuality(Number(e.target.value))}
                        className="mt-3 h-2 w-full cursor-pointer rounded-lg bg-[#E5E7EB]"
                      />
                      <div className="mt-1 flex justify-between text-xs text-[#6B7280]">
                        <span>Smaller file</span>
                        <span>Higher detail</span>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-[#4B5563] md:pb-2">
                      PNG uses lossless compression, so the quality slider does not apply. Switch
                      to JPEG or WebP for smaller lossy exports.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* File size comparison summary */}
            <div
              aria-live="polite"
              className="flex flex-col gap-4 border-b border-[#E2E6EC] bg-[#FAFBFC] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
            >
              <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2 text-sm">
                <div>
                  <span className="text-[#6B7280]">Original: </span>
                  <span className="font-mono font-semibold text-[#111827] tabular-nums">
                    {formatBytes(source.file.size)}
                  </span>
                </div>
                <span aria-hidden="true" className="text-[#CBD5E1]">
                  →
                </span>
                <div>
                  <span className="text-[#6B7280]">Compressed: </span>
                  <span className="font-mono font-semibold text-[#111827] tabular-nums">
                    {isProcessing || !compressed ? 'Processing...' : formatBytes(compressed.blob.size)}
                  </span>
                </div>
                {!isProcessing && compressed && (
                  <span
                    className={`inline-flex items-center gap-1 font-mono text-sm font-semibold tabular-nums ${
                      sizeDiff < 0
                        ? 'text-[#047857]'
                        : sizeDiff > 0
                          ? 'text-[#B45309]'
                          : 'text-[#4B5563]'
                    }`}
                  >
                    {sizeDiff < 0 && <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />}
                    {sizeDiff > 0 && <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />}
                    {sizeDiff < 0
                      ? `${pctDiff.toFixed(1)}% smaller (saved ${formatBytes(Math.abs(sizeDiff))})`
                      : sizeDiff > 0
                        ? `${pctDiff.toFixed(1)}% larger (+${formatBytes(sizeDiff)})`
                        : 'Same file size'}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2 text-sm font-medium text-[#374151] transition-colors hover:bg-[#F9FAFB] hover:text-[#111827] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
                >
                  Replace
                </button>
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  aria-label="Remove image"
                  className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-sm font-medium text-[#374151] transition-colors hover:bg-[#FEF2F2] hover:text-[#B91C1C] hover:border-[#FECACA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 shrink-0"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={isProcessing || !compressed}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download
                </button>
              </div>
            </div>

            {!isProcessing && compressed && sizeDiff > 0 && (
              <div className="border-b border-[#FDE68A] bg-[#FFFBEB] px-5 py-2.5 text-xs text-[#92400E] sm:px-6">
                This export is larger than the original file. Try lowering the quality slider or
                switching to WebP or JPEG.
              </div>
            )}

            {/* Side-by-side preview panes */}
            <div className="grid grid-cols-1 divide-y divide-[#E2E6EC] md:grid-cols-2 md:divide-x md:divide-y-0">
              <div className="p-5 sm:p-6">
                <div className="mb-3 flex items-center justify-between gap-2 text-xs text-[#6B7280]">
                  <span className="font-semibold text-[#111827]">Original</span>
                  <span className="font-mono tabular-nums">
                    {getReadableFormat(source.file.type)} · {source.width} × {source.height} px ·{' '}
                    {formatBytes(source.file.size)}
                  </span>
                </div>
                <div className="checker-bg flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg border border-[#E2E6EC]">
                  <img
                    src={source.url}
                    alt={`Original image preview: ${source.file.name}`}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <p className="mt-2 truncate text-xs text-[#6B7280]" title={source.file.name}>
                  {source.file.name}
                </p>
              </div>

              <div className="p-5 sm:p-6">
                <div className="mb-3 flex items-center justify-between gap-2 text-xs text-[#6B7280]">
                  <span className="font-semibold text-[#111827]">Compressed</span>
                  <span className="font-mono tabular-nums">
                    {compressed
                      ? `${getReadableFormat(compressed.mimeType)} · ${compressed.width} × ${compressed.height} px · ${formatBytes(compressed.blob.size)}`
                      : 'Encoding...'}
                  </span>
                </div>
                <div className="checker-bg flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg border border-[#E2E6EC]">
                  {isProcessing || !compressed ? (
                    <p className="text-sm font-medium text-[#4B5563]">Compressing in browser...</p>
                  ) : (
                    <img
                      src={compressed.url}
                      alt={`Compressed ${getReadableFormat(compressed.mimeType)} preview`}
                      className="max-h-full max-w-full object-contain"
                    />
                  )}
                </div>
                <p className="mt-2 truncate text-xs text-[#6B7280]">
                  {compressed
                    ? buildCompressedFilename(source.file.name, compressed.mimeType)
                    : 'Waiting for browser export...'}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Limitations & privacy explanation */}
      <section className="max-w-3xl space-y-3 text-sm leading-relaxed text-[#4B5563]">
        <h2 className="text-base font-semibold text-[#111827]">Good to know before downloading</h2>
        <p>
          Compression runs locally using your browser&apos;s canvas encoder, so your photos are
          never uploaded to any server. Temporary preview URLs are automatically cleared whenever
          you replace a file, remove it, or leave the page.
        </p>
        <p>
          Depending on the original file, re-encoding can occasionally produce a larger file. PNG
          exports are lossless, metadata (such as camera EXIF or location tags) and some ICC
          profiles may not be retained, exact target file sizes cannot be guaranteed, and animated
          images are out of scope (only a static frame is exported).
        </p>
      </section>
    </div>
  );
}
