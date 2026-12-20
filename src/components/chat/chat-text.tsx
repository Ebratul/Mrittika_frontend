import { Fragment } from 'react';

import { Link } from '@/i18n/navigation';
import { splitSitePaths } from '@/lib/chat';

/** A reply as plain text, never HTML; only paths of this site become links. */
export function ChatText({ text }: { text: string }) {
  return splitSitePaths(text).map((part, index) =>
    part.path ? (
      <Link key={index} href={part.path} className="font-semibold text-primary underline">
        {part.text}
      </Link>
    ) : (
      <Fragment key={index}>{part.text}</Fragment>
    ),
  );
}
