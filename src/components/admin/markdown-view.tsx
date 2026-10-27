import { Fragment, type ReactNode } from 'react';

import { type Block, type Inline, parseMarkdown } from '@/lib/admin/markdown';

function renderInline(nodes: readonly Inline[]): ReactNode {
  return nodes.map((node, index) => {
    switch (node.type) {
      case 'text':
        return <Fragment key={index}>{node.text}</Fragment>;
      case 'strong':
        return <strong key={index}>{renderInline(node.children)}</strong>;
      case 'em':
        return <em key={index}>{renderInline(node.children)}</em>;
      case 'link':
        return (
          <a
            key={index}
            href={node.href}
            rel="noopener noreferrer"
            className="text-primary underline underline-offset-4"
          >
            {renderInline(node.children)}
          </a>
        );
    }
  });
}

function renderBlock(block: Block, index: number): ReactNode {
  if (block.type === 'heading') {
    const Tag = `h${String(block.level)}` as 'h2' | 'h3' | 'h4';
    return (
      <Tag key={index} className="mt-4 font-semibold first:mt-0">
        {renderInline(block.children)}
      </Tag>
    );
  }
  if (block.type === 'list') {
    const List = block.ordered ? 'ol' : 'ul';
    return (
      <List key={index} className={block.ordered ? 'list-decimal pl-6' : 'list-disc pl-6'}>
        {block.items.map((item, itemIndex) => (
          <li key={itemIndex}>{renderInline(item)}</li>
        ))}
      </List>
    );
  }
  return <p key={index}>{renderInline(block.children)}</p>;
}

/** Page text rendered from the Markdown subset as React elements: no HTML from the database reaches the DOM. */
export function MarkdownView({ source }: { source: string }) {
  return (
    <div className="flex flex-col gap-3 text-ink">{parseMarkdown(source).map(renderBlock)}</div>
  );
}
