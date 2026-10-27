import type { ReactNode } from 'react';

import { safeExternalUrl } from '@/lib/contact';

type Block =
  | { kind: 'heading'; level: 2 | 3; text: string }
  | { kind: 'list'; ordered: boolean; items: string[] }
  | { kind: 'paragraph'; text: string };

const HEADING = /^(#{1,3})\s+(.*)$/;
const BULLET = /^[-*]\s+(.*)$/;
const NUMBERED = /^\d+[.)]\s+(.*)$/;

/**
 * The subset of Markdown the admin's page editor produces: headings, paragraphs, lists, bold, italic and links.
 * It becomes React elements, never HTML, so nothing the editor types can run as markup.
 */
export function parseMarkdown(source: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;

  const flush = () => {
    if (paragraph.length > 0) blocks.push({ kind: 'paragraph', text: paragraph.join(' ') });
    if (list) blocks.push({ kind: 'list', ...list });
    paragraph = [];
    list = null;
  };

  for (const raw of source.split(/\r?\n/)) {
    const line = raw.trim();
    const heading = HEADING.exec(line);
    const bullet = BULLET.exec(line) ?? NUMBERED.exec(line);
    if (line === '') {
      flush();
    } else if (heading) {
      flush();
      blocks.push({
        kind: 'heading',
        level: (heading[1] ?? '').length === 3 ? 3 : 2,
        text: heading[2] ?? '',
      });
    } else if (bullet) {
      const ordered = NUMBERED.test(line);
      if (paragraph.length > 0 || (list && list.ordered !== ordered)) flush();
      list ??= { ordered, items: [] };
      list.items.push(bullet[1] ?? '');
    } else if (list) {
      flush();
      paragraph.push(line);
    } else {
      paragraph.push(line);
    }
  }
  flush();
  return blocks;
}

const INLINE = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\)|\*[^*\s][^*]*\*|_[^_\s][^_]*_)/g;
const LINK = /^\[([^\]]+)\]\(([^)\s]+)\)$/;

function linkTarget(href: string): string | null {
  if (href.startsWith('/') && !href.startsWith('//')) return href;
  return safeExternalUrl(href);
}

function renderInline(text: string): ReactNode[] {
  return text.split(INLINE).map((part, index) => {
    const key = `${String(index)}-${part.slice(0, 8)}`;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={key}>{part.slice(2, -2)}</strong>;
    }
    const link = LINK.exec(part);
    if (link) {
      const [, label = '', href = ''] = link;
      const target = linkTarget(href);
      if (!target) return label;
      const external = !target.startsWith('/');
      return (
        <a
          key={key}
          href={target}
          className="font-semibold text-primary underline underline-offset-4 hover:text-primary-hover"
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {label}
        </a>
      );
    }
    if (
      part.length > 2 &&
      ((part.startsWith('*') && part.endsWith('*')) || (part.startsWith('_') && part.endsWith('_')))
    ) {
      return <em key={key}>{part.slice(1, -1)}</em>;
    }
    return part;
  });
}

export function Markdown({ source }: { source: string }) {
  return (
    <div className="flex max-w-prose flex-col gap-4 text-lg text-ink">
      {parseMarkdown(source).map((block, index) => {
        const key = `${block.kind}-${String(index)}`;
        if (block.kind === 'heading') {
          const Heading = block.level === 2 ? 'h2' : 'h3';
          return (
            <Heading
              key={key}
              className={
                block.level === 2 ? 'mt-4 text-2xl font-semibold' : 'mt-2 text-xl font-semibold'
              }
            >
              {renderInline(block.text)}
            </Heading>
          );
        }
        if (block.kind === 'list') {
          const List = block.ordered ? 'ol' : 'ul';
          return (
            <List
              key={key}
              className={`flex flex-col gap-2 pl-6 ${block.ordered ? 'list-decimal' : 'list-disc marker:text-primary'}`}
            >
              {block.items.map((item, itemIndex) => (
                <li key={`${key}-${String(itemIndex)}`}>{renderInline(item)}</li>
              ))}
            </List>
          );
        }
        return <p key={key}>{renderInline(block.text)}</p>;
      })}
    </div>
  );
}
