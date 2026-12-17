import { describe as group, expect, it } from 'vitest';
import {
	describe,
	displayName,
	expectedRatings,
	formatDayInput,
	mapsUrl,
	parseDay,
	ratingCount,
	toDayText
} from './labels.js';

group('dates typed as DD MM YYYY', () => {
	it.each([
		['28101996', '28 10 1996'],
		['4 12 2026', '04 12 2026'],
		['04.12.2026', '04 12 2026'],
		['4/12/2026', '04 12 2026'],
		['4122026', '4122026'], // ambiguous: left as typed
		['hier', 'hier']
	])('formats %j as %j', (typed, shown) => expect(formatDayInput(typed)).toBe(shown));

	it.each([
		['28101996', '1996-10-28'],
		['04 12 2026', '2026-12-04'],
		['4.12.2026', '2026-12-04'],
		['hier', 'hier']
	])('parses %j as %j', (typed, iso) => expect(parseDay(typed)).toBe(iso));

	it('shows an ISO date the way people type it', () => {
		expect(toDayText('2026-12-04')).toBe('04 12 2026');
	});
});

group('labels', () => {
	const labels = { fries: 'Frites', salad: 'Salade', other: 'Autre' };
	it('replaces "other" by its free text', () => {
		expect(describe(['fries', 'other'], labels, 'Polenta')).toBe('Frites, Polenta');
	});
	it('says when nothing is known', () => {
		expect(describe([], labels, null)).toBe('Non renseigné');
		expect(describe(null, labels, null)).toBe('Non renseigné');
	});
	it('counts ratings, with attendees when known', () => {
		expect(ratingCount(2, 0)).toBe('2 avis');
		expect(ratingCount(1, 3)).toBe('1 avis sur 3');
	});
	it('searches Maps for name and address', () => {
		expect(mapsUrl('Le Cygne', 'Rue du Maupas 2')).toContain(
			'query=Le%20Cygne%2C%20Rue%20du%20Maupas%202'
		);
	});
});

it('counts invited guests only when attendees are listed', () => {
	const who = (...ids: number[]) => ids.map((memberId) => ({ memberId }));
	expect(expectedRatings({ attendees: who(1, 2), guests: who(3), ratings: who(1, 4) })).toBe(4);
	expect(expectedRatings({ attendees: [], guests: who(3), ratings: who(3) })).toBe(0);
});

it('marks guests in names', () => {
	expect(displayName('Le Brochet', 'guest')).toBe('Le Brochet (invité)');
	expect(displayName('Sir Perchival')).toBe('Sir Perchival');
});
