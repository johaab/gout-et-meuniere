import { expect, it } from 'vitest';
import { safeNext } from './redirect.js';

const origin = 'https://goutetmeuniere.ch';

it.each(['/visits', '/visits/3?tab=x'])('keeps same-site path %j', (next) => {
	expect(safeNext(next, origin)).toBe(next);
});

it.each(['//evil.com', '/\\evil.com', 'https://evil.com/x', 'javascript:alert(1)'])(
	'refuses %j',
	(next) => expect(safeNext(next, origin)).toBeNull()
);

it('ignores a missing value', () => expect(safeNext(null, origin)).toBeNull());
