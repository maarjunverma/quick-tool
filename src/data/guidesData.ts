import { ToolId } from '../types';

export interface GuideTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface GuideFaq {
  question: string;
  answer: string;
}

export interface GuideArticle {
  slug: string;
  toolId: ToolId;
  toolLabel: string;
  title: string;
  readTime: string;
  metaTitle: string;
  metaDescription: string;
  targetKeyword: string;
  secondaryKeywords: string[];
  directAnswer: string;
  sections: {
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }[];
  table: GuideTable;
  faqs: GuideFaq[];
}

export interface KeywordCluster {
  toolId: ToolId;
  toolName: string;
  primaryKeywords: string[];
  secondaryKeywords: string[];
  longTailQuestions: string[];
  usUkNotes: string;
}

export const KEYWORD_CLUSTERS: KeywordCluster[] = [
  {
    toolId: 'text-counter',
    toolName: 'Text Counter',
    primaryKeywords: [
      'word counter',
      'character counter',
      'online word counter',
      'word count tool',
    ],
    secondaryKeywords: [
      'character counter without spaces',
      'word and character counter',
      'sentence counter',
      'paragraph counter',
      'reading time calculator',
      'letter counter',
    ],
    longTailQuestions: [
      '280 character counter for short social posts',
      'essay word counter free no sign up',
      'how many words is a 5 minute read',
      'meta description length checker',
      'UCAS personal statement word counter',
      'Common App essay word counter',
    ],
    usUkNotes:
      'US searches peak around "essay word counter" and "Common App"; UK searches add "dissertation word counter", "coursework word counter", and "UCAS personal statement".',
  },
  {
    toolId: 'work-hours',
    toolName: 'Work Hours Calculator',
    primaryKeywords: [
      'work hours calculator',
      'time card calculator',
      'timesheet calculator',
      'hours calculator',
    ],
    secondaryKeywords: [
      'overtime calculator',
      'time card calculator with breaks',
      'decimal time card calculator',
      'overnight shift hours calculator',
      'calculate hours worked between two times',
    ],
    longTailQuestions: [
      'how to convert minutes to decimal hours for payroll',
      'how to calculate net work hours minus unpaid lunch',
      'how to calculate night shift hours past midnight',
      'what is 7 hours 45 minutes in decimal hours',
    ],
    usUkNotes:
      'US users strongly prefer "time card calculator" and "lunch break"; UK users frequently search "shift hours calculator" and "timesheet calculator with breaks".',
  },
  {
    toolId: 'percentage',
    toolName: 'Percentage Calculator',
    primaryKeywords: [
      'percentage calculator',
      'percent calculator',
      'percentage change calculator',
      'discount calculator',
    ],
    secondaryKeywords: [
      'percent off calculator',
      'percentage increase calculator',
      'percentage decrease calculator',
      'sale price calculator',
      'what is x percent of y calculator',
      'markdown calculator',
    ],
    longTailQuestions: [
      'how to calculate percentage increase between two numbers',
      'how to calculate a 20% discount on a price',
      'how to find what percent one number is of another',
      'why can you not calculate percentage change from zero',
    ],
    usUkNotes:
      'Use currency-neutral examples so the calculator works naturally for both US dollars ($) and UK pounds (£) without misleading locale formatting.',
  },
  {
    toolId: 'image-compressor',
    toolName: 'Image Compressor',
    primaryKeywords: [
      'image compressor',
      'compress image online',
      'reduce image size',
      'photo compressor',
    ],
    secondaryKeywords: [
      'image compressor no upload',
      'private image compressor',
      'compress image locally in browser',
      'client-side image compressor',
      'compress WebP in browser',
      'offline JPEG compressor',
    ],
    longTailQuestions: [
      'how to compress images without uploading to a server',
      'safe image compressor for sensitive documents',
      'WebP vs JPEG vs PNG file size comparison',
      'why did compressing a PNG make the file larger',
    ],
    usUkNotes:
      'Privacy and "no upload" modifiers have lower competition than broad "image compressor" terms and convert strongly with freelancers, developers, and compliance-minded teams.',
  },
];

export const GUIDE_ARTICLES: GuideArticle[] = [
  {
    slug: 'word-character-counter-guide',
    toolId: 'text-counter',
    toolLabel: 'Text Counter',
    title: 'Word & Character Counter Guide: Social Limits, Essays, and Reading Time',
    readTime: '4 min read',
    metaTitle: 'Word & Character Counter Guide: Limits & Reading Time | QuickTools',
    metaDescription:
      'Learn how words, characters without spaces, sentences, and 200-WPM reading time are counted, with reference limits for social posts, SEO snippets, and essays.',
    targetKeyword: 'word and character counter guide',
    secondaryKeywords: [
      'character counter without spaces',
      'reading time estimate',
      'essay word count',
      '280 character limit',
    ],
    directAnswer:
      'A word counter splits text on whitespace boundaries, while a character counter counts every visible letter, punctuation mark, and space (or removes whitespace for a "no spaces" total). Reading time is normally estimated by dividing total words by 200 words per minute—for example, a 1,000-word article takes roughly 5 minutes to read.',
    sections: [
      {
        heading: 'Characters with spaces vs. without spaces',
        paragraphs: [
          'Most social networks, SMS gateways, and search engine snippets count every character including spaces and punctuation. By contrast, some translation agencies, freelance writing contracts, and academic forms specify character limits excluding spaces.',
          'Checking both numbers before submitting copy prevents surprise rejections—especially when pasting from word processors that include hidden line breaks or double spaces.',
        ],
      },
      {
        heading: 'Writing for US and UK academic limits',
        paragraphs: [
          'Students preparing applications or essays often work under tight caps. In the US, personal essays such as the Common App set strict word ceilings, while UK applicants preparing coursework, dissertations, or UCAS personal statements often face both word and character caps.',
        ],
        bullets: [
          'Always verify whether citations, headings, or titles count toward your official limit.',
          'Keep drafts in a local browser counter when handling unpublished essays or private client copy so nothing is uploaded to third-party servers.',
          'Use the paragraph and sentence counts to check pacing: long blocks of text are harder to scan on mobile screens.',
        ],
      },
      {
        heading: 'How estimated reading time works',
        paragraphs: [
          'Average adult silent reading speed for web prose typically falls around 200 to 250 words per minute. QuickTools uses a conservative 200-WPM baseline so estimates stay realistic for technical guides, instructions, and mobile readers.',
        ],
      },
    ],
    table: {
      caption: 'Common character and word length reference guide',
      headers: ['Format', 'Typical target', 'Notes'],
      rows: [
        ['Short social post (e.g., X)', '280 characters', 'Includes spaces; platform rules can change over time'],
        ['SEO page title', '50–60 characters', 'Helps prevent truncation in Google search snippets'],
        ['SEO meta description', '120–160 characters', 'Summarize clearly with one concise call to action'],
        ['1-minute spoken/read intro', '130–200 words', 'Depends on speaking pace and reading difficulty'],
        ['Standard blog guide', '800–1,500 words', 'Enough room for direct answers, examples, and FAQs'],
      ],
    },
    faqs: [
      {
        question: 'Does a character counter count spaces and line breaks?',
        answer:
          'Yes. Standard character counts include letters, numbers, punctuation marks, spaces, and line breaks. Use the "No spaces" figure if you only need visible characters.',
      },
      {
        question: 'How many words is a 5-minute read?',
        answer:
          'At an average reading pace of 200 words per minute, a 5-minute read is approximately 1,000 words.',
      },
      {
        question: 'Is my text saved or uploaded when I use the Text Counter?',
        answer:
          'No. Counting runs strictly in your browser memory with no account or server upload. Clearing the box or closing the tab removes your text immediately.',
      },
    ],
  },
  {
    slug: 'work-hours-overtime-decimal-guide',
    toolId: 'work-hours',
    toolLabel: 'Work Hours Calculator',
    title: 'How to Calculate Work Hours, Unpaid Breaks, Overtime, and Decimal Time',
    readTime: '5 min read',
    metaTitle: 'How to Calculate Work Hours, Breaks & Decimal Time | QuickTools',
    metaDescription:
      'Step-by-step guide to calculating net shift hours after unpaid breaks, handling overnight shifts past midnight, and converting minutes to decimal hours for payroll.',
    targetKeyword: 'how to calculate work hours',
    secondaryKeywords: [
      'decimal time card calculator',
      'unpaid break deduction',
      'overnight shift calculator',
      'calculate overtime hours',
    ],
    directAnswer:
      'To calculate net work hours, subtract your start time from your end time to get elapsed shift duration, then subtract unpaid break minutes. If the end time is earlier than the start time, add 24 hours for the overnight rollover. To convert remaining minutes to decimal hours for timesheets, divide minutes by 60 (for example, 30 minutes equals 0.50 hours).',
    sections: [
      {
        heading: 'Three common timesheet mistakes to avoid',
        paragraphs: [
          'Manual shift math frequently introduces payroll rounding errors—especially when people mistake 7 hours and 30 minutes for 7.30 hours instead of 7.50 hours.',
        ],
        bullets: [
          'Writing clock minutes as decimals: 45 minutes is 0.75 hours, not 0.45 hours.',
          'Forgetting unpaid meal breaks: an 8.5-hour window from 09:00 to 17:30 with a 30-minute unpaid break equals 8.00 net hours.',
          'Misreading midnight crossings: a shift from 22:00 to 06:30 spans 8 hours and 30 minutes total before any unpaid break.',
        ],
      },
      {
        heading: 'Tracking overtime and daily shortfalls',
        paragraphs: [
          'Overtime rules vary by employer contract, industry, and country (US and UK thresholds differ). Rather than guessing local labor laws, compare your net working hours against your own daily target—any time above target is surplus/overtime, and any time below is remaining time needed to hit target.',
        ],
      },
    ],
    table: {
      caption: 'Minutes to decimal hours conversion chart for payroll and invoices',
      headers: ['Minutes', 'Formula', 'Decimal hours'],
      rows: [
        ['15 min', '15 ÷ 60', '0.25 hrs'],
        ['20 min', '20 ÷ 60', '0.33 hrs'],
        ['30 min', '30 ÷ 60', '0.50 hrs'],
        ['45 min', '45 ÷ 60', '0.75 hrs'],
        ['50 min', '50 ÷ 60', '0.83 hrs'],
        ['60 min', '60 ÷ 60', '1.00 hrs'],
      ],
    },
    faqs: [
      {
        question: 'How do you convert 7 hours and 45 minutes into decimal hours?',
        answer:
          'Keep the whole hours (7) and divide the minutes by 60 (45 ÷ 60 = 0.75). Combined, 7 hours and 45 minutes equals 7.75 decimal hours.',
      },
      {
        question: 'How are overnight shifts calculated past midnight?',
        answer:
          'When the end time is earlier than the start time, treat the shift as ending the following calendar day: (24 hours − start time) + end time, then subtract unpaid breaks.',
      },
      {
        question: 'Why does the Work Hours Calculator block breaks longer than the shift?',
        answer:
          'Deducting an unpaid break longer than total elapsed time produces a nonsensical negative shift length. Validation catches typos immediately before you copy a figure onto a timesheet.',
      },
    ],
  },
  {
    slug: 'percentage-formulas-made-simple',
    toolId: 'percentage',
    toolLabel: 'Percentage Calculator',
    title: 'Percentage Formulas Made Simple: Discounts, Change, and Part of a Whole',
    readTime: '4 min read',
    metaTitle: 'Percentage Formulas: Discounts, Change & Ratios | QuickTools',
    metaDescription:
      'Clear guide to the four essential percentage formulas—X% of Y, retail discounts, percentage increase or decrease, and part of a whole—with worked examples.',
    targetKeyword: 'percentage formulas explained',
    secondaryKeywords: [
      'discount calculator formula',
      'percentage increase formula',
      'percentage decrease formula',
      'part as a percentage of whole',
    ],
    directAnswer:
      'Every common percentage problem uses one of four formulas: (X ÷ 100) × Y for finding a percent of a number; Price − (Price × Discount ÷ 100) for sale prices; ((New − Old) ÷ |Old|) × 100 for percentage change; and (Part ÷ Whole) × 100 for expressing a ratio as a percentage.',
    sections: [
      {
        heading: 'Worked example: Calculating a 20% discount',
        paragraphs: [
          'Suppose an item originally costs 50 (in dollars, pounds, or any currency) and is reduced by 20%. Multiply 50 by 0.20 to find the discount amount (10), then subtract 10 from 50 to get the final sale price of 40.',
        ],
      },
      {
        heading: 'Percentage increase vs. percentage decrease',
        paragraphs: [
          'Always measure change against the starting (old) value. Moving from 80 to 100 is an increase of 20 divided by 80, which equals +25%. Moving back down from 100 to 80 is a decrease of 20 divided by 100, which equals −20%. Because the baseline changed, the percentages are not symmetrical.',
        ],
      },
      {
        heading: 'Why zero denominators cannot produce a percentage',
        paragraphs: [
          'Mathematically, dividing any number by zero is undefined. If your starting value is 0 in a percentage change calculation—or the whole value is 0 in a ratio—report the absolute numeric change instead of a percentage.',
        ],
      },
    ],
    table: {
      caption: 'Four everyday percentage formulas at a glance',
      headers: ['Task', 'Formula', 'Example'],
      rows: [
        ['X% of Y', '(X ÷ 100) × Y', '15% of 240 = 36'],
        ['Discounted price', 'Price − (Price × D ÷ 100)', '25% off 120 = 90 (save 30)'],
        ['Percentage change', '((New − Old) ÷ |Old|) × 100', '80 → 100 = +25%'],
        ['Part of a whole', '(Part ÷ Whole) × 100', '45 of 180 = 25%'],
      ],
    },
    faqs: [
      {
        question: 'How do you calculate a 20% discount on 50?',
        answer:
          'Multiply 50 by 0.20 to get a discount of 10, then subtract 10 from 50. The final price is 40.',
      },
      {
        question: 'Why does a 50% drop followed by a 50% gain not return to the start?',
        answer:
          'A 50% drop from 100 leaves 50. A 50% increase on 50 only adds 25, leaving 75. Each percentage applies to the current baseline at that step.',
      },
      {
        question: 'Can I calculate percentage change from 0?',
        answer:
          'No. Percentage change divides by the original value, and dividing by zero is mathematically undefined. State the raw numeric increase instead.',
      },
    ],
  },
  {
    slug: 'compress-images-locally-no-upload',
    toolId: 'image-compressor',
    toolLabel: 'Image Compressor',
    title: 'How to Compress JPG, PNG, and WebP Images Without Uploading Them',
    readTime: '5 min read',
    metaTitle: 'How to Compress Images Locally Without Uploading | QuickTools',
    metaDescription:
      'Learn how browser-based HTML5 Canvas compression shrinks JPG, PNG, and WebP images privately on your device, plus when to choose lossy vs. lossless formats.',
    targetKeyword: 'compress images without uploading',
    secondaryKeywords: [
      'client-side image compressor',
      'WebP vs JPEG vs PNG',
      'private browser image compression',
      'why compressed PNG gets larger',
    ],
    directAnswer:
      'You can compress images without uploading them by using a browser-based compressor powered by the HTML5 Canvas API. Your browser decodes the file locally in device memory, re-encodes it into JPEG, WebP, or PNG at your chosen quality level, and creates a temporary download link—meaning photos, receipts, and screenshots never touch an external server.',
    sections: [
      {
        heading: 'When private, no-upload compression matters',
        paragraphs: [
          'Uploading internal screenshots, ID photos, client mockups, or scanned invoices to an unknown remote compressor introduces unnecessary privacy and compliance exposure. Processing locally avoids network upload time and ensures no copy stays stored on someone else’s machine.',
        ],
      },
      {
        heading: 'Choosing between WebP, JPEG, and PNG',
        paragraphs: [
          'Selecting the right output format usually saves far more bytes than cranking a quality slider down to extremes. As a general rule, start with WebP for web assets, JPEG for universal photo compatibility, and PNG only when you need crisp lossless graphics or pixel-exact transparency.',
        ],
        bullets: [
          'WebP typically delivers strong savings on both photos and transparent graphics across modern browsers.',
          'JPEG flattens transparency to a solid white background in QuickTools so transparent PNG areas never turn black.',
          'PNG uses lossless encoding, so a quality slider does not apply—and re-encoding an already compressed photo as PNG can increase file size.',
        ],
      },
      {
        heading: 'Important limits of browser canvas exports',
        paragraphs: [
          'Canvas re-encoding prioritizes speed and privacy, which comes with clear trade-offs: camera EXIF metadata (such as GPS tags) and some ICC color profiles are not always retained, animated images flatten to a single static frame, and exact target file sizes cannot be guaranteed.',
        ],
      },
    ],
    table: {
      caption: 'JPEG vs. WebP vs. PNG comparison for browser compression',
      headers: ['Format', 'Compression', 'Transparency', 'Best used for'],
      rows: [
        ['WebP', 'Lossy (adjustable)', 'Yes', 'Modern websites, blogs, lightweight screenshots'],
        ['JPEG', 'Lossy (adjustable)', 'No (white matte)', 'Photographs, email attachments, broad compatibility'],
        ['PNG', 'Lossless (fixed)', 'Yes', 'Logos, sharp UI graphics, line art requiring no blur'],
      ],
    },
    faqs: [
      {
        question: 'Why did compressing my image make the file size larger?',
        answer:
          'Already heavily optimized JPEGs or photos converted into lossless PNG can grow when re-encoded. Lower the quality slider slightly or switch to WebP to reduce file size.',
      },
      {
        question: 'Are my photos uploaded to a cloud server?',
        answer:
          'No. Everything runs inside your browser tab. Temporary preview URLs are revoked automatically when you replace an image, remove it, or close the page.',
      },
      {
        question: 'Does the compressor keep EXIF metadata or animation?',
        answer:
          'No. Browser canvas exports may strip EXIF metadata and some ICC profiles, and animated files are out of scope (only a single static frame is exported).',
      },
    ],
  },
];

export const TOOL_SEO_KEYWORDS: Record<ToolId, string[]> = KEYWORD_CLUSTERS.reduce(
  (acc, cluster) => {
    acc[cluster.toolId] = [
      ...cluster.primaryKeywords,
      ...cluster.secondaryKeywords,
      ...cluster.longTailQuestions,
    ];
    return acc;
  },
  {} as Record<ToolId, string[]>,
);

