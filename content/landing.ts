import type { Locale } from '@/types/game'

export interface LandingCopy {
  hero: { boot: string; headline1: string; headline2: string; subhead: string; ctaPrimary: string; ctaSecondary: string; scroll: string }
  gap: { label: string; title: string; caption: string; bigNum: string; bigLabel: string; smallLabel: string }
  how: { label: string; title: string; nodes: { icon: string; title: string }[]; note: string }
  myths: { label: string; title: string; items: { myth: string; teaser: string }[] }
  score: { label: string; title: string; caption: string; points: { emoji: string; label: string }[] }
  team: { label: string; title: string; caption: string }
  social: { label: string; title: string; subcopy: string; captionBar: string; follow: string }
  finale: { label: string; title: string; cta: string; fine: string; footer: string }
}

const en: LandingCopy = {
  hero: {
    boot: '> SYSTEM_ONLINE',
    headline1: 'YOU THINK AI',
    headline2: 'IS MAGIC.',
    subhead: 'Sit in the AI\'s chair. Two modes. No magic.',
    ctaPrimary: '> Try to be the AI',
    ctaSecondary: 'how it works ↓',
    scroll: 'SCROLL',
  },
  gap: {
    label: 'BEAT_01',
    title: 'Everyone has an opinion. Almost nobody knows how it works.',
    caption: 'Roughly 3 in 100 people can explain what AI is actually doing.',
    bigNum: '8,000,000,000',
    bigLabel: 'opinions about AI',
    smallLabel: 'in 100 actually understand it',
  },
  how: {
    label: 'BEAT_02',
    title: 'Two ways to play',
    nodes: [
      { icon: '💬', title: 'A vague message' },
      { icon: '⌨️', title: 'You respond' },
      { icon: '📊', title: 'Meter reacts' },
      { icon: '🏆', title: 'AI grades you' },
    ],
    note: 'Classic: pick your reply across 5 myth levels. Free Chat: type your own in one live round.',
  },
  myths: {
    label: 'BEAT_03',
    title: 'Six myths. Zero survivors.',
    items: [
      { myth: 'AI understands you', teaser: 'Vague in, vague out.' },
      { myth: 'AI knows everything', teaser: 'Training cutoffs are real.' },
      { myth: 'AI has feelings', teaser: 'Next-token prediction in a sweater.' },
      { myth: 'AI is objective', teaser: 'Data has opinions. So does it.' },
      { myth: 'AI replaces connection', teaser: 'Every chat starts from zero.' },
      { myth: 'AI handles anything', teaser: 'No options. No script.' },
    ],
  },
  score: {
    label: 'BEAT_04',
    title: 'Where do you land?',
    caption: 'An AI ranks how you did — on a scale from 1966 to now.',
    points: [
      { emoji: '🤖', label: 'ELIZA ’66' },
      { emoji: '📠', label: 'GPT-2' },
      { emoji: '✨', label: 'GPT-3.5' },
      { emoji: '🔥', label: 'GPT-4o' },
      { emoji: '🤨', label: '???' },
    ],
  },
  team: {
    label: 'BEAT_05',
    title: "That's us.",
    caption: 'Built for the Tool Building module — by people who wanted to actually get it.',
  },
  social: {
    label: 'BEAT_05',
    title: 'We asked strangers how AI works.',
    subcopy: 'Funnier — and scarier — than you think.',
    captionBar: 'ig://street_interviews/clip_01',
    follow: 'Follow us on Instagram →',
  },
  finale: {
    label: '// EXIT',
    title: 'Think you can be the AI?',
    cta: '> ENTER THE CHAIR _',
    fine: '2 modes · ~10 min · no signup',
    footer: '> you are the ai_ · a companion to the "Will AI take our jobs?" series',
  },
}

const de: LandingCopy = {
  hero: {
    boot: '> SYSTEM_ONLINE',
    headline1: 'DU HÄLTST KI',
    headline2: 'FÜR MAGIE.',
    subhead: 'Setz dich auf den Stuhl der KI. Zwei Modi. Keine Magie.',
    ctaPrimary: '> Versuch, die KI zu sein',
    ctaSecondary: 'so funktioniert es ↓',
    scroll: 'SCROLLEN',
  },
  gap: {
    label: 'BEAT_01',
    title: 'Jeder hat eine Meinung. Fast niemand weiß, wie es funktioniert.',
    caption: 'Etwa 3 von 100 Menschen können erklären, was KI wirklich tut.',
    bigNum: '8.000.000.000',
    bigLabel: 'Meinungen über KI',
    smallLabel: 'von 100 verstehen sie wirklich',
  },
  how: {
    label: 'BEAT_02',
    title: 'Zwei Spielmodi',
    nodes: [
      { icon: '💬', title: 'Eine vage Nachricht' },
      { icon: '⌨️', title: 'Du antwortest' },
      { icon: '📊', title: 'Anzeige reagiert' },
      { icon: '🏆', title: 'KI bewertet dich' },
    ],
    note: 'Klassik: wähle deine Antwort über 5 Mythen-Level. Free Chat: tippe selbst in einer Live-Runde.',
  },
  myths: {
    label: 'BEAT_03',
    title: 'Sechs Mythen. Keine Überlebenden.',
    items: [
      { myth: 'KI versteht dich', teaser: 'Vage rein, vage raus.' },
      { myth: 'KI weiß alles', teaser: 'Trainings-Stichtage sind real.' },
      { myth: 'KI hat Gefühle', teaser: 'Next-Token-Vorhersage im Pullover.' },
      { myth: 'KI ist objektiv', teaser: 'Daten haben Meinungen. Sie auch.' },
      { myth: 'KI ersetzt Nähe', teaser: 'Jeder Chat beginnt bei null.' },
      { myth: 'KI kann alles', teaser: 'Keine Optionen. Kein Skript.' },
    ],
  },
  score: {
    label: 'BEAT_04',
    title: 'Wo landest du?',
    caption: 'Eine KI bewertet, wie du warst — von 1966 bis heute.',
    points: [
      { emoji: '🤖', label: 'ELIZA ’66' },
      { emoji: '📠', label: 'GPT-2' },
      { emoji: '✨', label: 'GPT-3.5' },
      { emoji: '🔥', label: 'GPT-4o' },
      { emoji: '🤨', label: '???' },
    ],
  },
  team: {
    label: 'BEAT_05',
    title: 'Das sind wir.',
    caption: 'Gebaut für das Modul Tool Building — von Leuten, die es wirklich verstehen wollten.',
  },
  social: {
    label: 'BEAT_05',
    title: 'Wir haben Fremde gefragt, wie KI funktioniert.',
    subcopy: 'Lustiger — und beängstigender — als du denkst.',
    captionBar: 'ig://street_interviews/clip_01',
    follow: 'Folge uns auf Instagram →',
  },
  finale: {
    label: '// EXIT',
    title: 'Glaubst du, du kannst die KI sein?',
    cta: '> NIMM PLATZ _',
    fine: '2 Modi · ~10 Min · keine Anmeldung',
    footer: '> du bist die ki_ · Begleiter zur Serie „Will AI take our jobs?"',
  },
}

export const landingCopy: Record<Locale, LandingCopy> = { en, de }

// Team photos — drop 6 files in public/team/ named team-1.jpg … team-6.jpg.
export const TEAM_PHOTOS = [
  '/team/team-1.jpg',
  '/team/team-2.jpg',
  '/team/team-3.jpg',
  '/team/team-4.jpg',
  '/team/team-5.jpg',
  '/team/team-6.jpg',
] as const

// Optional external link for the clip (kept for reference / future use).
export const IG_CLIP_URL: string | null = process.env.NEXT_PUBLIC_IG_CLIP_URL ?? null
// The street-interview reel served locally from /public.
export const IG_CLIP_VIDEO = '/street-interviews.mp4'
