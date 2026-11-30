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
export const scoreLabels = {
	fish: 'Filets de perche (fraîcheur, cuisson, texture, goût)',
	fries: 'Frites',
	sides: 'Autres accompagnements (sauce, légumes, équilibre)',
	quantity: 'Quantité (portion, satiété)',
	value: 'Rapport qualité-prix',
	service: 'Service et ambiance'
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
];
const regionNames = new Intl.DisplayNames(['fr'], { type: 'region' });
export const countryName = (code: string) => regionNames.of(code) ?? code;

export const formatDate = (isoDate: string) =>
	new Date(`${isoDate}T12:00:00`).toLocaleDateString('fr-CH', {
		weekday: 'long',
		day: 'numeric',
		month: 'long',
		year: 'numeric'
	});
