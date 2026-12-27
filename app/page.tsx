import { StillPage } from '@/components/Still';
import { words } from '@/lib/event';

export default function Home() {
  return <StillPage label={words.bar.label} text={words.privateParty} />;
}
