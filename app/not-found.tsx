import { StillPage } from '@/components/Still';
import { words } from '@/lib/event';

export default function NotFound() {
  return <StillPage label={words.bar.label} text={words.badLink} />;
}
