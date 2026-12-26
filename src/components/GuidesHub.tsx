import { useEffect } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { GUIDE_ARTICLES, GuideArticle } from '../data/guidesData';
import { ToolId } from '../types';

interface GuidesHubProps {
  initialSlug?: string | null;
  onOpenTool: (tool: ToolId) => void;
  onSelectArticleSlug: (slug: string | null) => void;
}

function ArticleView({
  article,
  onBack,
  onOpenTool,
}: {
  article: GuideArticle;
  onBack: () => void;
  onOpenTool: (tool: ToolId) => void;
}) {
  // Update document title, meta description, meta keywords, and JSON-LD silently for SEO crawlers
  useEffect(() => {
    const prevTitle = document.title;
    const descEl = document.querySelector('meta[name="description"]');
    const prevDesc = descEl?.getAttribute('content') ?? '';
    const kwEl = document.querySelector('meta[name="keywords"]');
    const prevKw = kwEl?.getAttribute('content') ?? '';
    const ogTitleEl = document.querySelector('meta[property="og:title"]');
    const ogDescEl = document.querySelector('meta[property="og:description"]');

    document.title = article.metaTitle;
    if (descEl) descEl.setAttribute('content', article.metaDescription);
    if (kwEl) {
      kwEl.setAttribute(
        'content',
        [article.targetKeyword, ...article.secondaryKeywords].join(', '),
      );
    }
    if (ogTitleEl) ogTitleEl.setAttribute('content', article.metaTitle);
    if (ogDescEl) ogDescEl.setAttribute('content', article.metaDescription);

    const scriptId = 'quicktools-article-jsonld';
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();

    const script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Article',
          headline: article.title,
          description: article.metaDescription,
          keywords: [article.targetKeyword, ...article.secondaryKeywords].join(', '),
          publisher: { '@type': 'Organization', name: 'QuickTools' },
        },
        {
          '@type': 'FAQPage',
          mainEntity: article.faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer,
            },
          })),
        },
      ],
    });
    document.head.appendChild(script);

    return () => {
      document.title = prevTitle;
      if (descEl) descEl.setAttribute('content', prevDesc);
      if (kwEl) kwEl.setAttribute('content', prevKw);
      document.getElementById(scriptId)?.remove();
    };
  }, [article]);

  return (
    <article className="max-w-3xl space-y-8">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm text-sm font-medium text-[#1D4ED8] transition-colors hover:text-[#1E40AF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to all guides
      </button>

      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280]">
          <span>{article.toolLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{article.readTime}</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
          {article.title}
        </h1>
      </header>

      <div className="space-y-8 rounded-xl border border-[#E2E6EC] bg-white p-6 sm:p-8">
        <section aria-label="Quick answer" className="border-b border-[#EEF0F4] pb-6">
          <p className="text-xs font-semibold text-[#1D4ED8]">Quick answer</p>
          <p className="mt-2 text-[15px] leading-relaxed text-[#111827]">{article.directAnswer}</p>
        </section>

        {article.sections.map((section) => (
          <section key={section.heading} className="space-y-3">
            <h2 className="text-lg font-semibold text-[#111827]">{section.heading}</h2>
            {section.paragraphs.map((p, idx) => (
              <p key={idx} className="text-[15px] leading-relaxed text-[#374151]">
                {p}
              </p>
            ))}
            {section.bullets && (
              <ul className="list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-[#374151]">
                {section.bullets.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}

        <section className="space-y-3 pt-2">
          <h2 className="text-lg font-semibold text-[#111827]">{article.table.caption}</h2>
          <div className="overflow-x-auto rounded-lg border border-[#E2E6EC]">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E6EC] bg-[#FAFBFC]">
                  {article.table.headers.map((head) => (
                    <th key={head} className="px-4 py-2.5 font-semibold text-[#111827]">
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF0F4]">
                {article.table.rows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-4 py-2.5 text-[#374151] ${
                          cIdx === 1 ? 'font-mono text-xs tabular-nums text-[#111827]' : ''
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-4 border-t border-[#EEF0F4] pt-6">
          <h2 className="text-lg font-semibold text-[#111827]">Frequently asked questions</h2>
          <dl className="divide-y divide-[#EEF0F4]">
            {article.faqs.map((faq) => (
              <div key={faq.question} className="py-4 first:pt-0 last:pb-0">
                <dt className="text-[15px] font-semibold text-[#111827]">{faq.question}</dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-[#4B5563]">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="flex flex-col gap-3 border-t border-[#EEF0F4] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-[#111827]">Try it locally in your browser</p>
            <p className="text-xs text-[#6B7280]">No sign-up, no server upload, instant results.</p>
          </div>
          <button
            type="button"
            onClick={() => onOpenTool(article.toolId)}
            className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
          >
            Open {article.toolLabel}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}

export function GuidesHub({ initialSlug, onOpenTool, onSelectArticleSlug }: GuidesHubProps) {
  const selectedArticle = initialSlug
    ? GUIDE_ARTICLES.find((a) => a.slug === initialSlug) ?? null
    : null;

  if (selectedArticle) {
    return (
      <ArticleView
        article={selectedArticle}
        onBack={() => onSelectArticleSlug(null)}
        onOpenTool={onOpenTool}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      {GUIDE_ARTICLES.map((article) => (
        <article
          key={article.slug}
          className="flex flex-col justify-between rounded-xl border border-[#E2E6EC] bg-white p-6"
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280]">
              <span>{article.toolLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{article.readTime}</span>
            </div>
            <h2 className="text-lg font-semibold leading-snug text-[#111827]">
              <button
                type="button"
                onClick={() => onSelectArticleSlug(article.slug)}
                className="cursor-pointer rounded-sm text-left transition-colors hover:text-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
              >
                {article.title}
              </button>
            </h2>
            <p className="text-sm leading-relaxed text-[#4B5563]">{article.metaDescription}</p>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#EEF0F4] pt-4 text-sm">
            <button
              type="button"
              onClick={() => onSelectArticleSlug(article.slug)}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-sm font-medium text-[#1D4ED8] transition-colors hover:text-[#1E40AF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
            >
              Read guide
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onOpenTool(article.toolId)}
              className="cursor-pointer whitespace-nowrap rounded-sm text-[#6B7280] transition-colors hover:text-[#111827] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
            >
              Open tool
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
