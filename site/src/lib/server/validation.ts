import { z } from 'zod';
import { cookings, sauces, starters, wouldReturnAnswers } from '../enums.js';

z.config(z.locales.fr()); // French error messages

// Optional fields: absent or empty → null.
const optionalText = (max: number) =>
	z
		.string()
		.trim()
		.max(max)
		.optional()
		.transform((v) => v || null);
const optional = <T extends z.ZodType>(schema: T) =>
	z
		.union([z.literal(''), schema])
		.optional()
		.transform((v) => (v === '' || v === undefined ? null : (v as z.output<T>)));

export const visitSchema = z
	.object({
		restaurantId: z.union([z.literal('new'), z.coerce.number().int().positive()]),
		newRestaurantName: optionalText(100),
		newRestaurantAddress: optionalText(200),
		newRestaurantWebsite: optional(z.url({ protocol: /^https?$/ })),
		date: z.iso.date(),
		priceChf: optional(z.coerce.number().min(0).max(500)),
		perchOrigin: optional(z.string().regex(/^[A-Z]{2}$/)),
		hasFries: z
			.enum(['', 'yes', 'no'])
			.default('')
			.transform((v) => (v ? v === 'yes' : null)),
		otherSides: optionalText(200),
		cooking: optional(z.enum(cookings)),
		sauces: z.array(z.enum(sauces)),
		starter: optional(z.enum(starters)),
		preparationNotes: optionalText(500)
	})
	.refine((v) => v.restaurantId !== 'new' || v.newRestaurantName, {
		path: ['newRestaurantName'],
		message: 'Nom du restaurant requis.'
	});

const scoreError = { error: 'Choisis une note de 1 à 5.' };
const score = z.coerce.number(scoreError).int(scoreError).min(1, scoreError).max(5, scoreError);

export const reviewSchema = z.object({
	fish: score,
	fries: optional(score),
	sides: score,
	quantity: score,
	value: score,
	service: score,
	filletCount: optional(z.coerce.number().int().min(0).max(30)),
	wouldReturn: z.enum(wouldReturnAnswers),
	comment: optionalText(2000),
	destinyId: z.coerce.number({ error: 'Choisis une réponse.' }).int().positive()
});

/** FormData → plain object; `arrays` lists multi-value fields (checkboxes). */
export function formValues(data: FormData, arrays: string[] = []) {
	const values: Record<string, string | string[]> = {};
	for (const key of new Set(data.keys())) {
		values[key] = arrays.includes(key) ? data.getAll(key).map(String) : String(data.get(key));
	}
	for (const key of arrays) values[key] ??= [];
	return values;
}

/** Field → first error message, for the form. */
export const fieldErrors = (error: z.ZodError) =>
	Object.fromEntries(
		Object.entries(z.flattenError(error).fieldErrors).map(([k, v]) => [k, (v as string[])[0]])
	) as Record<string, string>;
