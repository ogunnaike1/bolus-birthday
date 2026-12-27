import { redirect } from 'next/navigation';
import { StillPage } from '@/components/Still';
import { words } from '@/lib/event';

// Read PARTY_CODE on each visit, not once at build time.
export const dynamic = 'force-dynamic';

// The front page goes straight to the invitation, so anyone with the domain can see it, address included.
export default function Home() {
  const code = process.env.PARTY_CODE;
  if (code && code.length >= 12) redirect(`/p/${encodeURIComponent(code)}`);
  return <StillPage label={words.bar.label} text={words.privateParty} />;
}
