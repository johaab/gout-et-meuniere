/** Average of the given scores (nulls ignored), one decimal. */
export const average = (scores: (number | null)[]) => {
	const given = scores.filter((n): n is number => n !== null);
	return given.length ? Math.round((given.reduce((a, b) => a + b, 0) / given.length) * 10) / 10 : 0;
};

export const ratingAverage = (r: {
	fish: number;
	fries: number | null;
	sides: number;
	quantity: number;
	value: number;
	service: number;
}) => average([r.fish, r.fries, r.sides, r.quantity, r.value, r.service]);
