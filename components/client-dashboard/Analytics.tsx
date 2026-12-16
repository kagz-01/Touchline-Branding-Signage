import Link from 'next/link';
import AccountIcon from './AccountIcon';
import { AccountEmptyState, AccountPageHeader } from './AccountUI';

export default function ProjectsView() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <AccountPageHeader
        title="Projects"
        description="Follow project updates and keep related conversations and documents in one place."
      />
      <AccountEmptyState
        icon="project"
        title="Project tracking is not connected yet"
        description="For updates on work in progress, open the related request conversation or contact the Touchline team."
        action={(
          <Link href="/client-dashboard/requests" className="btn-primary inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold">
            <AccountIcon name="request" className="h-4 w-4" />
            View requests
          </Link>
        )}
      />
    </div>
  );
}
