import { z } from 'zod';
import { cookings, sauces, starters, wouldReturnAnswers } from '../enums.js';
import { perchOrigins } from '../labels.js';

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

// URLs: "www.x.ch" is accepted and stored as "https://www.x.ch".
const website = optional(
	z.preprocess(
		(v) =>
			typeof v === 'string' && v && !/^https?:\/\//i.test(v.trim()) ? `https://${v.trim()}` : v,
		z.url({ protocol: /^https?$/, hostname: z.regexes.domain, error: 'Adresse web invalide.' })
	)
);

export const nicknameSchema = z
	.string()
	.trim()
	.min(2, 'Au moins 2 caractères.')
	.max(30, '30 caractères maximum.')
	.regex(/^[\p{L}\p{N} '._-]+$/u, "Lettres, chiffres, espaces et . _ - ' uniquement.");

export const restaurantSchema = z.object({
	name: z.string().trim().min(2, 'Au moins 2 caractères.').max(100, '100 caractères maximum.'),
	address: optional(
		z
			.string()
			.trim()
			.max(200, '200 caractères maximum.')
			.regex(/\b\d{4}\s+\p{L}/u, 'Indique aussi le NPA et la localité, par exemple 1003 Lausanne.')
	),
	website
});

const isoDay = (offsetDays: number) =>
	new Date(Date.now() + offsetDays * 86_400_000).toISOString().slice(0, 10);

export const visitSchema = z
	.object({
		restaurantId: z.coerce.number({ error: 'Choisis un restaurant.' }).int().positive(),
		date: z.iso
			.date({ error: 'Date invalide.' })
			.refine((d) => d >= '2026-01-01', 'Date trop ancienne.')
			.refine((d) => d <= isoDay(365), 'Date trop lointaine.'),
		priceChf: optional(
			z.coerce
				.number({ error: 'Prix invalide.' })
				.min(5, 'Au moins CHF 5.')
				.max(200, 'Au plus CHF 200.')
				.refine((n) => Math.round(n * 20) === n * 20, 'Au centime près : 0.05, 0.10…')
		),
		perchOrigin: optional(z.enum(perchOrigins)),
		hasFries: z
			.enum(['', 'yes', 'no'])
			.default('')
			.transform((v) => (v ? v === 'yes' : null)),
		otherSides: optionalText(200),
		cooking: optional(z.enum(cookings)),
		sauces: z.array(z.enum(sauces)).transform((list) => [...new Set(list)]),
		starter: optional(z.enum(starters)),
		preparationNotes: optionalText(500),
		attendees: z
			.array(z.coerce.number().int().positive())
			.default([])
			.transform((ids) => [...new Set(ids)])
	})
	.superRefine((v, ctx) => {
		if (v.sauces.includes('none') && v.sauces.length > 1) {
			ctx.addIssue({
				code: 'custom',
				path: ['sauces'],
				message: '« Sans sauce » ne va pas avec une autre sauce.'
			});
		}
		const other = v.cooking === 'other' || v.starter === 'other' || v.sauces.includes('other');
		if (other && !v.preparationNotes) {
			ctx.addIssue({
				code: 'custom',
				path: ['preparationNotes'],
				message: 'Précise ce que recouvre « autre ».'
			});
		}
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
	filletCount: optional(
		z.coerce
			.number({ error: 'Nombre invalide.' })
			.int('Nombre entier.')
			.min(1, 'Au moins 1 filet.')
			.max(30, 'Au plus 30 filets.')
	),
	wouldReturn: z.enum(wouldReturnAnswers),
	comment: optionalText(2000).refine((c) => !c || c.length >= 3, 'Commentaire trop court.'),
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
