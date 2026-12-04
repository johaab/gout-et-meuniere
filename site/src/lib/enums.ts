// Allowed values, shared by the DB schema, validation and the UI.
// Guests: invited to rate one visit with a personal link, no email, no login.
export const memberKinds = ['member', 'guest'] as const;

export const visitStatuses = ['draft', 'open', 'closed'] as const;
export const preparations = ['meuniere', 'fried', 'other'] as const;
// Sauce on the fillets (one) vs sauces served apart, for dipping (several).
export const fishSauces = [
	'none',
	'meuniere_butter',
	'lemon_butter',
	'herb_butter',
	'cream',
	'other'
] as const;
export const dipSauces = ['tartare', 'mayonnaise', 'ketchup', 'other'] as const;
// In the plate, next to the fillets.
export const sides = ['fries', 'boiled_potatoes', 'salad', 'vegetables', 'rice', 'other'] as const;
// Served before the main dish.
export const starters = ['none', 'salad', 'soup', 'other'] as const;
export const wouldReturnAnswers = ['yes', 'maybe', 'no'] as const;

export type VisitStatus = (typeof visitStatuses)[number];
export type DipSauce = (typeof dipSauces)[number];
export type Side = (typeof sides)[number];

/** Fries get a score when the plate has fries, or when the sides aren't known. */
export const friesApply = (plate: readonly string[] | null) =>
	!plate?.length || plate.includes('fries');
