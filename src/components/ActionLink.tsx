import Link from 'next/link';
import type { Action } from '@/lib/types';

export function ActionLink({ action }: { action: Action }) {
  return (
    <Link href={action.href} className={`btn btn--${action.priority}`}>
      {action.label}
    </Link>
  );
}

export function Actions({ actions }: { actions?: Action[] }) {
  if (!actions?.length) return null;
  return (
    <div className="actions">
      {actions.map((a) => (
        <ActionLink key={a.label + a.href} action={a} />
      ))}
    </div>
  );
}
