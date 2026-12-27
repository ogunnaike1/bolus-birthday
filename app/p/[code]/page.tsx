import { redirect } from 'next/navigation';

/** Links of the old /p/code kind still work. */
export default function OldLink() {
  redirect('/');
}
