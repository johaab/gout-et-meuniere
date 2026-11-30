// Allowed values, shared by the DB schema, validation and the UI.
export const visitStatuses = ['draft', 'open', 'closed'] as const;
export const cookings = ['meuniere', 'fried', 'other'] as const;
export const sauces = ['tartare', 'lemon_butter', 'herb_butter', 'cream', 'none', 'other'] as const;
export const starters = ['none', 'salad', 'soup', 'other'] as const;
export const wouldReturnAnswers = ['yes', 'maybe', 'no'] as const;

export type VisitStatus = (typeof visitStatuses)[number];
export type Sauce = (typeof sauces)[number];
