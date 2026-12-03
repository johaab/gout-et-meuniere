import { expect, it } from 'vitest';
import { normalize } from './suggestions.js';

it.each([
	['Café de l’Évêché', "cafe de l'eveche"],
	['  BRASSERIE   La Bavaria ', 'brasserie la bavaria'],
	['Rue du Petit-Chêne 10, 1003 Lausanne', 'rue du petit chene 10 1003 lausanne']
])('compares %j like %j', (a, b) => expect(normalize(a)).toBe(normalize(b)));

it('keeps different restaurants different', () => {
	expect(normalize('Le Cygne')).not.toBe(normalize('Le Lacustre'));
});
