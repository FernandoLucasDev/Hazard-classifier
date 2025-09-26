import { Booking, ClassificationResult } from './types';
import { normalize } from './utils';

const hazardousProducts = new Set<string>([
  'battery',
  'batteries',
  'pilha',
  'pilhas',
  'battery pack',
  'lithium battery',
  'litio',
  'lithium',
  'paint',
  'tinta',
  'paint thinner',
  'thinner',
  'solvent',
  'solvente',
  'acid',
  'acido',
  'acidic',
  'alkali',
  'ammonia',
  'amonia',
  'mercury',
  'mercurio',
  'asbestos',
  'amianto',
  'oil',
  'oleo',
  'motor oil',
  'gas cylinder',
  'gas',
  'gás',
  'propane',
  'propano',
  'butane',
  'butano',
  'pesticide',
  'pesticida',
  'agrotoxico',
  'agrotóxico',
  'insecticide',
  'inseticida',
  'fireworks',
  'explosive',
  'ammunition',
  'aerosol',
  'spray',
  'corrosive',
  'corrosivo',
  'toxic',
  'toxico'
]);

const hazardousKeywords = [
  'lithium',
  'litio',
  'battery',
  'bateria',
  'pilha',
  'paint',
  'tinta',
  'thinner',
  'solvent',
  'solvente',
  'acido',
  'acid',
  'amonia',
  'ammonia',
  'mercury',
  'mercurio',
  'amianto',
  'asbestos',
  'propano',
  'propane',
  'gás',
  'gas',
  'butano',
  'butane',
  'pesticida',
  'pesticide',
  'agrotoxico',
  'inseticida',
  'insecticide',
  'oleo',
  'oil',
  'motor oil',
  'corrosivo',
  'corrosive',
  'inflamavel',
  'inflamável',
  'flammable',
  'explosivo',
  'explosive',
  'aerosol',
  'spray',
  'ammunition',
  'fireworks',
  'cyanide',
  'cianeto'
];

const negativeIndicators = [
  'no hazardous',
  'no hazards',
  'nao contem',
  'não contém',
  'nao contem produtos perigosos',
  'sem perigo',
  'nao perigoso',
  'sem baterias',
  'no batteries',
  'no battery',
  'household',
  'domestico',
  'doméstico',
  'residencial',
  'residuos domesticos'
];

type ScoreMatches = {
  score: number;
  matches: string[];
};

const scoreText = (text?: string): ScoreMatches => {
  const n = normalize(text);
  let score = 0;
  const matches: string[] = [];
  for (const p of hazardousProducts) {
    if (n.includes(p)) {
      score += 3;
      matches.push(p);
    }
  }
  for (const k of hazardousKeywords) {
    if (n.includes(k)) {
      score += 1;
      matches.push(k);
    }
  }
  for (const neg of negativeIndicators) {
    if (n.includes(neg)) {
      score -= 2;
      matches.push('neg:' + neg);
    }
  }
  return { score, matches };
};

export const classifyBooking = (booking: Booking): ClassificationResult => {
  const productsText = Array.isArray(booking.products)
    ? booking.products.join(' ')
    : booking.products || '';
  const desc = booking.description || '';
  const notes = booking.internalNotes || '';
  const p = scoreText(productsText);
  const d = scoreText(desc);
  const n = scoreText(notes);
  const totalScore = p.score * 1.2 + d.score + n.score * 1.1;
  const matchedSet = new Set<string>([...p.matches, ...d.matches, ...n.matches]);
  const hazardous = totalScore >= 2;
  return {
    hazardous,
    score: Number(totalScore.toFixed(2)),
    matched: Array.from(matchedSet)
  };
};
