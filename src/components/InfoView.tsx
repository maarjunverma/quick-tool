import { ArrowLeft } from 'lucide-react';
import { InfoPageId, ToolId } from '../types';

interface InfoViewProps {
  page: InfoPageId;
  onBackToTools: (tool?: ToolId) => void;
}

const INFO_CONTENT: Record<
  InfoPageId,
  { heading: string; intro: string; sections: { title: string; body: string[] }[] }
> = {
  about: {
    heading: 'About QuickTools',
    intro:
      'QuickTools brings four everyday browser utilities into one simple, distraction-free workspace with no accounts or uploads.',
    sections: [
      {
        title: 'What is included',
        body: [
          'The site provides a Text Counter, a Work Hours Calculator, a four-mode Percentage Calculator, and a local Image Compressor. Each tool is designed to return clear results in as few steps as possible on desktop, tablet, and mobile screens.',
        ],
      },
      {
        title: 'Local-first design',
        body: [
          'Every calculation and image export runs inside your own browser memory. There is no server-side processing, no login wall, and no cloud storage of your drafts or files.',
        ],
      },
    ],
  },
  privacy: {
    heading: 'Privacy Policy',
    intro:
      'QuickTools is built so that your text, shift times, numbers, and image files remain on your device.',
    sections: [
      {
        title: 'Data processing',
        body: [
          'Text entered into the Text Counter, figures entered into the Work Hours and Percentage calculators, and images selected in the Image Compressor are processed locally by your browser. They are not uploaded, stored, or shared with any remote service.',
        ],
      },
      {
        title: 'Temporary browser memory',
        body: [
          'When you compress an image, the browser creates temporary local object URLs for preview and download. Those URLs are revoked as soon as you replace the image, remove it, or close the page.',
        ],
      },
      {
        title: 'Analytics and advertising',
        body: [
          'This version of QuickTools runs without third-party analytics trackers or advertising scripts. If analytics or advertising are introduced in the future, this policy should be updated with clear notice and any required consent controls beforehand.',
        ],
      },
    ],
  },
  terms: {
    heading: 'Terms of Use',
    intro:
      'QuickTools is provided free of charge for general everyday reference and convenience.',
    sections: [
      {
        title: 'Accuracy and verification',
        body: [
          'Calculations are intended for quick everyday checks. Please double-check critical payroll, tax, financial, or publishing figures against official requirements before relying on them.',
        ],
      },
      {
        title: 'Image processing limitations',
        body: [
          'Browser canvas exports may remove metadata (such as EXIF details) and ICC profiles, flatten animated images to a single frame, or produce a larger file depending on format and quality settings. Exact output file sizes are not guaranteed.',
        ],
      },
    ],
  },
  contact: {
    heading: 'Contact',
    intro:
      'Feedback, bug reports, and accessibility notes help keep QuickTools clear and reliable.',
    sections: [
      {
        title: 'Before public deployment',
        body: [
          'QuickTools runs entirely as a static browser application with no backend message handler. Add your preferred support email address or contact page URL here before publishing to a public domain.',
        ],
      },
    ],
  },
};

export function InfoView({ page, onBackToTools }: InfoViewProps) {
  const content = INFO_CONTENT[page];

  return (
    <article className="max-w-3xl space-y-6">
      <button
        type="button"
        onClick={() => onBackToTools('text-counter')}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm text-sm font-medium text-[#1D4ED8] transition-colors hover:text-[#1E40AF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to tools
      </button>

      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-[#111827]">{content.heading}</h1>
        <p className="text-base leading-relaxed text-[#4B5563]">{content.intro}</p>
      </header>

      <div className="space-y-6 rounded-xl border border-[#E2E6EC] bg-white p-6 sm:p-8">
        {content.sections.map((section) => (
          <section key={section.title} className="space-y-2">
            <h2 className="text-base font-semibold text-[#111827]">{section.title}</h2>
            {section.body.map((paragraph, idx) => (
              <p key={idx} className="text-sm leading-relaxed text-[#4B5563]">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>
    </article>
  );
}
