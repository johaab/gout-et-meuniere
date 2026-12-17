import { describe, expect, it } from 'vitest';
import {
	emailSchema,
	nicknameSchema,
	ratingSchema,
	restaurantSchema,
	suggestionSchema,
	visitSchema
} from './validation.js';

const errors = (result: { success: boolean; error?: { issues: { path: PropertyKey[] }[] } }) =>
	result.success ? [] : result.error!.issues.map((i) => i.path.join('.'));

describe('visitSchema', () => {
	const visit = { restaurantId: '1', date: '04 12 2026' };

	it('accepts a minimal visit and parses the typed date', () => {
		const parsed = visitSchema.parse(visit);
		expect(parsed.date).toBe('2026-12-04');
		expect(parsed.sides).toEqual([]);
		expect(parsed.priceChf).toBeNull();
	});
	it('refuses impossible dates and prices off 5 centimes', () => {
		expect(errors(visitSchema.safeParse({ ...visit, date: '31 02 2026' }))).toContain('date');
		expect(errors(visitSchema.safeParse({ ...visit, priceChf: '22.33' }))).toContain('priceChf');
	});
	it('needs a precision for every « Autre »', () => {
		const result = visitSchema.safeParse({ ...visit, sides: ['other'], starter: 'other' });
		expect(errors(result)).toEqual(expect.arrayContaining(['sidesOther', 'starterOther']));
	});
	it('caps the attendees list', () => {
		const attendees = Array.from({ length: 51 }, (_, i) => String(i + 1));
		expect(errors(visitSchema.safeParse({ ...visit, attendees }))).toContain('attendees');
	});
});

describe('ratingSchema', () => {
	const rating = {
		fish: '4',
		sides: '3',
		quantity: '4',
		value: '2',
		service: '4',
		filletCount: '8',
		wouldReturn: 'maybe',
		destinyId: '6'
	};
	it('accepts a complete rating', () => expect(ratingSchema.safeParse(rating).success).toBe(true));
	it('wants the fillet count', () => {
		expect(errors(ratingSchema.safeParse({ ...rating, filletCount: '' }))).toContain('filletCount');
		expect(errors(ratingSchema.safeParse({ ...rating, filletCount: undefined }))).toContain(
			'filletCount'
		);
	});
	it('keeps scores between 1 and 5', () => {
		expect(errors(ratingSchema.safeParse({ ...rating, fish: '6' }))).toContain('fish');
		expect(errors(ratingSchema.safeParse({ ...rating, fish: '0' }))).toContain('fish');
	});
});

describe('restaurantSchema', () => {
	it('adds https to a bare website and wants a postcode in the address', () => {
		const parsed = restaurantSchema.parse({
			name: 'Test',
			address: 'Rue X 1, 1003 Lausanne',
			website: 'www.test.ch'
		});
		expect(parsed.website).toBe('https://www.test.ch');
		expect(errors(restaurantSchema.safeParse({ name: 'Test', address: 'Rue X 1' }))).toContain(
			'address'
		);
	});
	it('refuses non-web links', () => {
		expect(
			errors(restaurantSchema.safeParse({ name: 'Test', website: 'javascript:alert(1)' }))
		).toContain('website');
	});
});

describe('nicknameSchema', () => {
	it.each(['Jo la Perche', 'Élodie', "O'Neil"])('accepts %j', (n) =>
		expect(nicknameSchema.safeParse(n).success).toBe(true)
	);
	it.each(['x', '<script>', 'a'.repeat(31)])('refuses %j', (n) =>
		expect(nicknameSchema.safeParse(n).success).toBe(false)
	);
});

describe('suggestionSchema', () => {
	const address = 'Quai d’Ouchy 1, 1006 Lausanne';
	it('needs a name and a full address, with strict lengths', () => {
		expect(suggestionSchema.parse({ name: 'Le Lacustre', address })).toMatchObject({ address });
		expect(suggestionSchema.safeParse({ name: 'x', address }).success).toBe(false);
		expect(suggestionSchema.safeParse({ name: 'Ok' }).success).toBe(false);
		expect(
			suggestionSchema.safeParse({ name: 'Ok', address, message: 'a'.repeat(501) }).success
		).toBe(false);
	});
	it('refuses non-web links', () => {
		expect(
			suggestionSchema.safeParse({ name: 'Ok', address, website: 'javascript:alert(1)' }).success
		).toBe(false);
	});
});

describe('Swiss address format', () => {
	it.each([
		'Rue du Simplon 7, 1006 Lausanne',
		'Allée E. Ansermet 3, 1003 Lausanne',
		'Rue du Village 6C, 1164 Buchillon',
		"Avenue d'Ouchy 38, 1006 Lausanne",
		'Rue du Petit-Chêne 10, 1003 Lausanne'
	])('accepts %j', (address) => {
		expect(suggestionSchema.safeParse({ name: 'Ok', address }).success).toBe(true);
	});
	it.each([
		'Ouchy',
		'Rue du Simplon, 1006 Lausanne',
		'Rue du Simplon 7 1006 Lausanne',
		'Rue du Simplon 7, Lausanne'
	])('refuses %j', (address) => {
		expect(suggestionSchema.safeParse({ name: 'Ok', address }).success).toBe(false);
	});
});

it('normalizes emails and refuses invalid ones', () => {
	expect(emailSchema.parse('  Paul@Example.CH ')).toBe('paul@example.ch');
	expect(emailSchema.safeParse('paul@').success).toBe(false);
});
