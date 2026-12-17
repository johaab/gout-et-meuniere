import { z } from 'zod';
import {
	dipSauces,
	fishSauces,
	preparations,
	sides,
	starters,
	wouldReturnAnswers
} from '../enums.js';
import { parseDay, perchOrigins } from '../labels.js';

z.config(z.locales.fr()); // French error messages

// Checkbox lists: absent → [], duplicates removed.
const uniqueList = <T extends z.ZodType>(item: T) =>
	z
		.array(item)
		.default([])
		.transform((list) => [...new Set(list)]);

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

export const emailSchema = z
	.string()
	.trim()
	.toLowerCase()
	.pipe(z.email('Adresse e-mail invalide.'));

export const nicknameSchema = z
	.string()
	.trim()
	.min(2, 'Au moins 2 caractères.')
	.max(30, '30 caractères maximum.')
	.regex(/^[\p{L}\p{N} '._-]+$/u, "Lettres, chiffres, espaces et . _ - ' uniquement.");

// "Rue du Simplon 7, 1006 Lausanne": street, number (6C ok), comma, 4-digit postcode, city.
const swissAddress = z
	.string()
	.trim()
	.max(200, '200 caractères maximum.')
	.regex(
		/^\p{L}[\p{L}\p{M}'’. -]*\s\d+[a-zA-Z]?\s*,\s*\d{4}\s+\p{L}[\p{L}\p{M}'’. -]*$/u,
		'Écris l’adresse complète, par exemple Rue du Simplon 7, 1006 Lausanne.'
	);

export const suggestionSchema = z.object({
	name: z.string().trim().min(2, 'Au moins 2 caractères.').max(100, '100 caractères maximum.'),
	address: swissAddress,
	website,
	message: optionalText(500)
});

export const restaurantSchema = z.object({
	name: z.string().trim().min(2, 'Au moins 2 caractères.').max(100, '100 caractères maximum.'),
	address: optional(swissAddress),
	website
});

const isoDay = (offsetDays: number) =>
	new Date(Date.now() + offsetDays * 86_400_000).toISOString().slice(0, 10);

export const visitSchema = z
	.object({
		restaurantId: z.coerce.number({ error: 'Choisis un restaurant.' }).int().positive(),
		date: z
			.preprocess(
				(v) => (typeof v === 'string' ? parseDay(v) : v),
				z.iso.date({ error: 'Date invalide, écris-la comme 04 12 2026.' })
			)
			.refine((d) => d >= '2026-01-01', 'Date trop ancienne.')
			.refine((d) => d <= isoDay(365), 'Date trop lointaine.'),
		priceChf: optional(
			z.coerce
				.number({ error: 'Prix invalide.' })
				.min(5, 'Au moins CHF 5.')
				.max(200, 'Au plus CHF 200.')
				.refine((n) => Math.round(n * 20) === n * 20, 'Au centime près : 0.05, 0.10…')
		),
		perchOrigin: optional(z.enum(perchOrigins)),
		preparation: optional(z.enum(preparations)),
		preparationOther: optionalText(100),
		fishSauce: optional(z.enum(fishSauces)),
		fishSauceOther: optionalText(100),
		dipSauces: uniqueList(z.enum(dipSauces)),
		dipSaucesOther: optionalText(100),
		sides: uniqueList(z.enum(sides)),
		sidesOther: optionalText(100),
		starter: optional(z.enum(starters)),
		starterOther: optionalText(100),
		attendees: z
			.array(z.coerce.number().int().positive())
			.max(50, '50 participants maximum.')
			.default([])
			.transform((ids) => [...new Set(ids)])
	})
	.superRefine((v, ctx) => {
		// Every "Autre" needs its own precision.
		const others = [
			['preparationOther', v.preparation === 'other'],
			['fishSauceOther', v.fishSauce === 'other'],
			['dipSaucesOther', v.dipSauces.includes('other')],
			['sidesOther', v.sides.includes('other')],
			['starterOther', v.starter === 'other']
		] as const;
		for (const [field, isOther] of others) {
			if (isOther && !v[field]) {
				ctx.addIssue({ code: 'custom', path: [field], message: 'Précise ta réponse « Autre ».' });
			}
		}
	});

const scoreError = { error: 'Choisis une note de 1 à 5.' };
const score = z.coerce.number(scoreError).int(scoreError).min(1, scoreError).max(5, scoreError);

export const ratingSchema = z.object({
	fish: score,
	fries: optional(score),
	sides: score,
	quantity: score,
	value: score,
	service: score,
	filletCount: z.preprocess(
		(v) => (v === '' ? undefined : v), // an empty field reads as missing, not as 0
		z.coerce
			.number({ error: 'Indique le nombre de filets.' })
			.int('Nombre entier.')
			.min(1, 'Au moins 1 filet.')
			.max(30, 'Au plus 30 filets.')
	),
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
