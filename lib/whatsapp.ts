import type { Words } from './event';
import type { Saved } from '@/components/Reply';

/** A link that opens WhatsApp with the reply typed out. The guest still has to press send there. */
export function whatsappLink(number: string, words: Words['reply'], r: Saved) {
  const lines = [
    words.hello.replace('{name}', () => r.name),
    r.reply === 'yes' ? words.going : words.notGoing,
    r.diet && `${words.dietLine}: ${r.diet}`,
    r.song && `${words.songLine}: ${r.song}`,
    r.note,
  ];
  return `https://wa.me/${number}?text=${encodeURIComponent(lines.filter(Boolean).join('\n'))}`;
}
