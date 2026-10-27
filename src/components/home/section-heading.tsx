import { ArrowRightIcon } from '@phosphor-icons/react/ssr';

import { Link } from '@/i18n/navigation';

interface SectionHeadingProps {
  id: string;
  title: string;
  body?: string;
  action?: { href: string; label: string };
}

export function SectionHeading({ id, title, body, action }: SectionHeadingProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <h2 id={id} className="text-3xl font-semibold text-ink sm:text-4xl">
          {title}
        </h2>
        {body ? <p className="mt-2 text-lg text-ink-muted">{body}</p> : null}
      </div>
      {action ? (
        <Link
          href={action.href}
          className="inline-flex min-h-11 shrink-0 items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline"
        >
          {action.label}
          <ArrowRightIcon aria-hidden weight="duotone" className="size-5" />
        </Link>
      ) : null}
    </div>
  );
}
