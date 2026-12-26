export type ToolId =
  | 'text-counter'
  | 'work-hours'
  | 'percentage'
  | 'image-compressor';

export type InfoPageId = 'about' | 'privacy' | 'terms' | 'contact';

export type RouteId = ToolId | 'guides' | InfoPageId;

export interface ToolMeta {
  id: ToolId;
  navLabel: string;
  heading: string;
  summary: string;
  pageTitle: string;
  metaDescription: string;
}

export const TOOLS: ToolMeta[] = [
  {
    id: 'text-counter',
    navLabel: 'Text Counter',
    heading: 'Text Counter',
    summary:
      'Count words, characters, sentences, paragraphs, and estimated reading time as you type or paste.',
    pageTitle: 'Text Counter – Word & Character Count | QuickTools',
    metaDescription:
      'Free online word counter, character counter without spaces, sentence count, reading time estimate, and 280-character post check. Runs locally in your browser.',
  },
  {
    id: 'work-hours',
    navLabel: 'Work Hours',
    heading: 'Work Hours Calculator',
    summary:
      'Work out net shift time after unpaid breaks, including overnight shifts, overtime, and remaining target hours.',
    pageTitle: 'Work Hours Calculator – Shift & Overtime | QuickTools',
    metaDescription:
      'Free time card and work hours calculator with unpaid break deductions, overnight shifts, decimal hours for payroll, and overtime or remaining target time.',
  },
  {
    id: 'percentage',
    navLabel: 'Percentage',
    heading: 'Percentage Calculator',
    summary:
      'Switch between four everyday percentage calculations with instant results and clear breakdowns.',
    pageTitle: 'Percentage Calculator – Discounts & Change | QuickTools',
    metaDescription:
      'Calculate X percent of Y, discount sale prices, percentage increase or decrease, and part of a whole with step-by-step formulas and instant browser results.',
  },
  {
    id: 'image-compressor',
    navLabel: 'Image Compressor',
    heading: 'Image Compressor',
    summary:
      'Compress JPG, PNG, and WebP images up to 15 MB directly inside your browser without uploading files.',
    pageTitle: 'Image Compressor – No Upload & Private | QuickTools',
    metaDescription:
      'Compress JPG, PNG, and WebP images locally in your browser with no server upload. Adjust quality, compare before and after previews, and download instantly.',
  },
];

export const TOOL_IDS = new Set<string>(TOOLS.map((t) => t.id));
export const INFO_PAGE_IDS = new Set<string>(['about', 'privacy', 'terms', 'contact']);
