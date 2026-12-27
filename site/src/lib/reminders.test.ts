import { expect, it } from 'vitest';
import { daysBetween, reminderDue, reminderMail, zurichDay, zurichHour } from './reminders.js';

it('reminds on days 2 and 5, then weekly', () => {
	const due = Array.from({ length: 30 }, (_, d) => d).filter(reminderDue);
	expect(due).toEqual([2, 5, 12, 19, 26]);
});

it('counts days and reads the time in Lausanne', () => {
	expect(daysBetween('2026-12-04', '2026-12-06')).toBe(2);
	expect(daysBetween('2026-03-27', '2026-04-03')).toBe(7); // across the clock change
	const winter = new Date('2026-12-25T08:00:00Z');
	const summer = new Date('2026-07-01T07:00:00Z');
	expect([zurichHour(winter), zurichHour(summer)]).toEqual([9, 9]);
	expect(zurichDay(new Date('2026-12-24T23:30:00Z'))).toBe('2026-12-25');
});

it('writes one email for one or several visits', () => {
	const one = reminderMail('S', 'Jo', [{ id: 1, restaurant: 'Le Port', date: '2026-12-18' }]);
	expect(one.subject).toBe('Ton avis sur Le Port est attendu');
	expect(one.text).toContain('S/visits/1/rating');
	const two = reminderMail('S', null, [
		{ id: 1, restaurant: 'Le Port', date: '2026-12-18' },
		{ id: 2, restaurant: 'La Gare', date: '2026-11-20' }
	]);
	expect(two.subject).toBe('2 perches attendent ton avis');
	expect(two.text).toMatch(/^Salut,\n/);
	expect(two.text).toContain('La Gare du');
	expect(two.text).toContain('S/visits/2/rating');
});

it('links each visit in the HTML version and escapes names', () => {
	const { html } = reminderMail('S', 'Jo', [
		{ id: 1, restaurant: "Le P'tit <Central>", date: '2026-12-18' },
		{ id: 2, restaurant: 'La Gare', date: '2026-11-20' }
	]);
	expect(html).toMatch(
		/<td[^>]*><a href="S\/visits\/1\/rating"[^>]*>Le P&#39;tit &#60;Central&#62; du/
	);
	expect(html).toMatch(/<td[^>]*><a href="S\/visits\/2\/rating"[^>]*>La Gare du/);
	expect(html).toContain('href="S/me#rappels"');
});
