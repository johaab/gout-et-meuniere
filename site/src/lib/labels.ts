// French UI labels.
import type {
	dipSauces,
	fishSauces,
	preparations,
	sides,
	starters,
	wouldReturnAnswers,
	VisitStatus
} from './enums.js';

export const statusLabels: Record<VisitStatus, string> = {
	draft: 'Brouillon',
	open: 'Ouverte',
	closed: 'Fermée'
};
export const preparationLabels: Record<(typeof preparations)[number], string> = {
	meuniere: 'Meunière (farinés et poêlés au beurre)',
	fried: 'Frits (panés ou en beignets)',
	other: 'Autre'
};
export const fishSauceLabels: Record<(typeof fishSauces)[number], string> = {
	none: 'Sans sauce',
	meuniere_butter: 'Beurre meunière',
	lemon_butter: 'Beurre citron',
	herb_butter: 'Beurre aux herbes',
	cream: 'Sauce à la crème',
	other: 'Autre'
};
export const dipSauceLabels: Record<(typeof dipSauces)[number], string> = {
	tartare: 'Sauce tartare',
	mayonnaise: 'Mayonnaise',
	ketchup: 'Ketchup',
	other: 'Autre'
};
export const sideLabels: Record<(typeof sides)[number], string> = {
	fries: 'Frites',
	boiled_potatoes: 'Pommes vapeur',
	salad: 'Salade',
	vegetables: 'Légumes',
	rice: 'Riz',
	other: 'Autre'
};
export const starterLabels: Record<(typeof starters)[number], string> = {
	none: 'Aucune',
	salad: 'Salade',
	soup: 'Soupe',
	other: 'Autre'
};
export const wouldReturnLabels: Record<(typeof wouldReturnAnswers)[number], string> = {
	yes: 'Oui',
	maybe: 'Mouais',
	no: 'Non'
};
// What MEMBER_EMAILS still needs for a member.
export const accessLabels = { add: 'Accès à ajouter', remove: 'Accès à retirer' };

// Each score: a short title and the points it covers.
export const scoreLabels = {
	fish: { label: 'Filets de perche', points: ['Fraîcheur', 'Cuisson', 'Texture', 'Goût'] },
	fries: { label: 'Frites', points: ['Cuisson', 'Croustillant', 'Assaisonnement'] },
	sides: {
		label: 'Autres accompagnements',
		points: ['Sauce', 'Légumes', 'Équilibre de l’assiette']
	},
	quantity: { label: 'Quantité', points: ['Portion', 'Satiété'] },
	value: { label: 'Rapport qualité-prix', points: ['Le repas vaut-il son prix ?'] },
	service: { label: 'Service et ambiance', points: ['Accueil', 'Rapidité', 'Cadre'] }
} as const;

// A score with a French decimal comma: 3,6.
export const formatScore = (n: number) => String(n).replace('.', ',');

// Score words, 1 to 5.
export const scoreWords = [
	'À rejeter à l’eau',
	'Petite prise',
	'Belle prise',
	'Très belle prise',
	'Prise du siècle'
] as const;

// Common perch origins first; ISO 3166 codes, names from the browser/runtime.
export const perchOrigins = [
	'CH',
	'EE',
	'PL',
	'RU',
	'FI',
	'LT',
	'LV',
	'SE',
	'IE',
	'NL',
	'DE',
	'FR',
	'IT',
	'KZ'
] as const;
const regionNames = new Intl.DisplayNames(['fr'], { type: 'region' });
export const countryName = (code: string) => regionNames.of(code) ?? code;

export const formatDate = (isoDate: string) =>
	new Date(`${isoDate}T12:00:00`).toLocaleDateString('fr-CH', {
		weekday: 'long',
		day: 'numeric',
		month: 'long',
		year: 'numeric'
	});

/** Ratings expected: attendees plus invited guests, or 0 (unknown) when no attendees are listed. */
export const expectedRatings = (v: { attendees: unknown[]; guests: unknown[] }) =>
	v.attendees.length ? v.attendees.length + v.guests.length : 0;

/** "2 avis", or "2 / 5 avis" when attendees are known. */
export const ratingCount = (ratings: number, expected: number) =>
	expected ? `${ratings} / ${expected} avis` : `${ratings} avis`;

/** "Frites, Autre" → "Frites, polenta": the "other" entry shows its free text. */
export const describe = <T extends string>(
	values: readonly T[] | T | null,
	labels: Record<T, string>,
	other: string | null
) => {
	const list: readonly T[] = values === null ? [] : Array.isArray(values) ? values : [values as T];
	if (!list.length) return 'Non renseigné';
	return list.map((x: T) => (x === 'other' && other ? other : labels[x])).join(', ');
};

// "4 12 2026", "04.12.2026", "4/12/2026" or "04122026".
const dayMonthYear = /^\s*(\d{1,2})[\s./-]+(\d{1,2})[\s./-]+(\d{4})\s*$/;
const digitsOnly = /^\s*(\d{2})(\d{2})(\d{4})\s*$/;

/** Typed date → "DD MM YYYY" when recognisable, else unchanged. */
export const formatDayInput = (text: string) => {
	const m = digitsOnly.exec(text) ?? dayMonthYear.exec(text);
	return m ? `${m[1].padStart(2, '0')} ${m[2].padStart(2, '0')} ${m[3]}` : text;
};

/** Typed date → "2026-12-04" (ISO), else the input. */
export const parseDay = (text: string) => {
	const m = digitsOnly.exec(text) ?? dayMonthYear.exec(text);
	return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : text.trim();
};

/** "2026-12-04" → "04 12 2026", the format people type. */
export const toDayText = (iso: string) => iso.split('-').reverse().join(' ');

/** Google Maps search for the restaurant: with its name, Maps lands on its own pin. */
export const mapsUrl = (name: string, address: string) =>
	`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name}, ${address}`)}`;

/** Public name of a member, before they picked a nickname. */
export const displayName = (nickname: string | null, kind = 'member') =>
	(nickname ?? 'Sans surnom') + (kind === 'guest' ? ' (invité)' : '');
