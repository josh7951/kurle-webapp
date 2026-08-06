import type { QuizQuestion } from '../types';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    question: "What's your curl pattern?",
    hint: 'Not sure? Pick the closest — your stylist will confirm.',
    options: [
      { id: '3a-3c', label: '3A – 3C · Loose to tight curls' },
      { id: '4a', label: '4A · Coily, springy S-pattern' },
      { id: '4b', label: '4B · Sharp Z-pattern coils' },
      { id: '4c', label: '4C · Tightest coils, maximum shrinkage' },
      { id: 'unsure', label: "I'm not sure" },
    ],
  },
  {
    id: 'q2',
    question: 'How long is your hair right now?',
    options: [
      {
        id: 'short',
        label: 'Short (TWA or faded)',
        filterTagIds: ['taper-fade', 'afro-shape-up', 'wash-n-go'],
      },
      {
        id: 'medium',
        label: 'Medium (4–8 inches stretched)',
        filterTagIds: ['two-strand-twists', 'cornrows', 'bantu-knots'],
      },
      {
        id: 'long',
        label: 'Long (8+ inches stretched)',
        filterTagIds: ['box-braids', 'knotless-braids', 'silk-press'],
      },
    ],
  },
  {
    id: 'q3',
    question: "What's the goal?",
    multiSelect: true,
    options: [
      {
        id: 'protective',
        label: 'Protective style I can keep for weeks',
        filterTagIds: ['box-braids', 'knotless-braids', 'crochet-styles', 'two-strand-twists'],
      },
      {
        id: 'fresh-cut',
        label: 'A fresh cut or shape-up',
        filterTagIds: ['taper-fade', 'afro-shape-up', 'big-chop'],
      },
      {
        id: 'event',
        label: 'Special-event look',
        filterTagIds: ['silk-press', 'bantu-knots', 'color-treatment'],
      },
      {
        id: 'locs',
        label: 'Start or maintain locs',
        filterTagIds: ['starter-locs', 'loc-retwist'],
      },
      {
        id: 'low-effort',
        label: 'Everyday low-maintenance',
        filterTagIds: ['wash-n-go', 'cornrows'],
      },
    ],
  },
  {
    id: 'q4',
    question: 'Any care needs we should match for?',
    multiSelect: true,
    options: [
      { id: 'gentle', label: 'Gentle on my scalp and edges', filterTagIds: ['gentle-scalp'] },
      { id: 'sensory', label: 'Quiet, low-sensory setting', filterTagIds: ['low-sensory'] },
      { id: 'kids', label: "It's for my kid", filterTagIds: ['kids-styles', 'kid-friendly'] },
      { id: 'accessible', label: 'Wheelchair accessible', filterTagIds: ['wheelchair-accessible'] },
      { id: 'none', label: 'No specific needs' },
    ],
  },
  {
    id: 'q5',
    question: "What's your budget for this visit?",
    options: [
      { id: 'budget-1', label: 'Under $60' },
      { id: 'budget-2', label: '$60 – $150' },
      { id: 'budget-3', label: '$150+' },
    ],
  },
];
