<script lang="ts">
	// Stroke icons (paths from Lucide, ISC licence).
	const paths = {
		open: ['m9 18 6-6-6-6'],
		plus: ['M5 12h14', 'M12 5v14'],
		minus: ['M5 12h14'],
		check: ['M3 13l6 6L21 5'], // fills the box like the other icons
		pin: [
			'M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0',
			'M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0z'
		],
		globe: [
			'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z',
			'M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20',
			'M2 12h20'
		],
		edit: [
			'M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z',
			'm15 5 4 4'
		],
		lock: [
			'M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z',
			'M7 11V7a5 5 0 0 1 10 0v4'
		],
		unlock: [
			'M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z',
			'M7 11V7a5 5 0 0 1 9.9-1'
		],
		'user-plus': [
			'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2',
			'M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z',
			'M19 8v6',
			'M22 11h-6'
		],
		'user-x': [
			'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2',
			'M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z',
			'm17 8 5 5',
			'm22 8-5 5'
		],
		'user-check': [
			'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2',
			'M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z',
			'm16 11 2 2 4-4'
		],
		copy: [
			'M10 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2z',
			'M4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2'
		],
		trash: [
			'M3 6h18',
			'M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6',
			'M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2'
		]
	};
	let { name, size = 18 }: { name: keyof typeof paths; size?: number } = $props();
</script>

<svg
	viewBox="0 0 24 24"
	width={size}
	height={size}
	fill="none"
	stroke="currentColor"
	stroke-width="2"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
>
	{#each paths[name] as d (d)}<path {d} />{/each}
</svg>
