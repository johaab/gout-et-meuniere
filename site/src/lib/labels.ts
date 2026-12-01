// French UI labels.
import type { cookings, starters, wouldReturnAnswers, Sauce, VisitStatus } from './enums.js';

export const statusLabels: Record<VisitStatus, string> = {
	draft: 'Brouillon',
	open: 'Ouverte',
	closed: 'Fermée'
};
export const cookingLabels: Record<(typeof cookings)[number], string> = {
	meuniere: 'Meunière',
	fried: 'Frits (panés)',
	other: 'Autre'
};
export const sauceLabels: Record<Sauce, string> = {
	tartare: 'Sauce tartare',
	lemon_butter: 'Beurre citron',
	herb_butter: 'Beurre aux herbes',
	cream: 'Sauce à la crème',
	none: 'Sans sauce',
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
	maybe: 'Peut-être',
	no: 'Non'
};
// Each score: a short title and the points it covers.
export const scoreLabels = {
	fish: { label: 'Filets de perche', points: ['Fraîcheur', 'Cuisson', 'Texture', 'Goût'] },
	fries: { label: 'Frites', points: [] },
	sides: {
		label: 'Autres accompagnements',
		points: ['Sauce', 'Légumes', 'Équilibre de l’assiette']
	},
	quantity: { label: 'Quantité', points: ['Portion', 'Satiété'] },
	value: { label: 'Rapport qualité-prix', points: ['Le repas vaut-il son prix ?'] },
	service: { label: 'Service et ambiance', points: ['Accueil', 'Rapidité', 'Cadre'] }
} as const;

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

/** "2 critiques", or "2 / 5 critiques" when attendees are known. */
export const reviewCount = (reviews: number, expected: number) =>
	expected
		? `${reviews} / ${expected} critique${expected === 1 ? '' : 's'}`
		: `${reviews} critique${reviews === 1 ? '' : 's'}`;
