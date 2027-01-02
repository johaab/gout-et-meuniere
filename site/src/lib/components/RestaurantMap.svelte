<script lang="ts">
	import type { Map as MapLibre } from 'maplibre-gl';
	// Bundlers move MapLibre away from its worker file: tell it where the worker went.
	import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';

	export type MapRestaurant = {
		id: number;
		name: string;
		address: string | null;
		website: string | null;
		lat: number;
		lng: number;
	};

	// Restaurants as fish pins on OpenStreetMap (OpenFreeMap vector tiles, free, no key).
	// MapLibre is heavy: loaded only when the map is shown.
	let { restaurants, linked }: { restaurants: MapRestaurant[]; linked: boolean } = $props();

	const STYLE = 'https://tiles.openfreemap.org/styles/positron';
	const LAUSANNE: [number, number] = [6.633, 46.52];
	// The site's fish, head down: its snout marks the spot.
	const FISH = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="6.3 1.5 11.4 21" width="22" height="40" aria-hidden="true"><g transform="rotate(-90 12 12)"><path fill="#1d6b73" stroke="#fff" stroke-width="0.9" stroke-linejoin="round" d="M2 12c2.5-3.6 6-5.2 10-5.2 3.4 0 5.9 1.8 7.4 3.5L22 8.2v7.6l-2.6-2.1C17.9 15.4 15.4 17.2 12 17.2c-4 0-7.5-1.6-10-5.2z"/><circle cx="7" cy="11.2" r="1.1" fill="#fff"/></g></svg>`;

	function popup(r: MapRestaurant) {
		// Built from DOM nodes, not HTML strings: names come from forms.
		const box = document.createElement('div');
		const name = document.createElement(linked || r.website ? 'a' : 'strong');
		name.textContent = r.name;
		if (name instanceof HTMLAnchorElement) {
			name.href = linked ? `/restaurants/${r.id}` : r.website!;
			if (!linked) name.rel = 'noopener';
		}
		box.appendChild(name);
		if (r.address) {
			const address = document.createElement('p');
			address.textContent = r.address;
			box.appendChild(address);
		}
		return box;
	}

	function mount(container: HTMLElement) {
		let map: MapLibre | undefined;
		let gone = false;
		(async () => {
			const [maplibre] = await Promise.all([
				import('maplibre-gl'),
				import('maplibre-gl/dist/maplibre-gl.css')
			]);
			if (gone) return;
			maplibre.setWorkerUrl(workerUrl);
			const m = (map = new maplibre.Map({
				container,
				style: STYLE,
				center: LAUSANNE,
				zoom: 12,
				attributionControl: { compact: true }
			}));
			m.addControl(new maplibre.NavigationControl({ showCompass: false }));
			m.on('load', () => {
				m.setPaintProperty('water', 'fill-color', '#cfe2e4'); // Léman teal, light
				// Place names in French when known (« Lac Léman », not « Lake Geneva »).
				for (const layer of m.getStyle().layers) {
					const field = layer.type === 'symbol' && JSON.stringify(layer.layout?.['text-field']);
					if (field && field.includes('name:latin'))
						m.setLayoutProperty(layer.id, 'text-field', [
							'coalesce',
							['get', 'name:fr'],
							['get', 'name:latin'],
							['get', 'name']
						]);
				}
			});
			const bounds = new maplibre.LngLatBounds();
			for (const r of restaurants) {
				const pin = document.createElement('button');
				pin.type = 'button';
				pin.className = 'pin';
				pin.innerHTML = FISH;
				pin.setAttribute('aria-label', r.name);
				new maplibre.Marker({ element: pin, anchor: 'bottom' })
					.setLngLat([r.lng, r.lat])
					.setPopup(new maplibre.Popup({ offset: 36, closeButton: false }).setDOMContent(popup(r)))
					.addTo(m);
				bounds.extend([r.lng, r.lat]);
			}
			if (restaurants.length > 1) m.fitBounds(bounds, { padding: 20, maxZoom: 15, duration: 0 });
			else if (restaurants.length) m.setCenter([restaurants[0].lng, restaurants[0].lat]);
		})();
		return () => {
			gone = true;
			map?.remove();
		};
	}
</script>

<div class="map" {@attach mount}></div>

<style>
	.map {
		height: min(70svh, 40rem);
		border: 1px solid var(--line);
		border-radius: var(--radius-lg);
		overflow: hidden;
		background: var(--panel);
	}
	.map :global(.pin) {
		display: block;
		padding: 0;
		border: 0;
		background: none;
		cursor: pointer;
		filter: drop-shadow(0 1px 1px var(--shadow));
	}
	.map :global(.maplibregl-popup-content) {
		padding: var(--space-2) var(--space-3);
		border-radius: var(--radius);
		font: inherit;
		font-size: var(--text-base);
		box-shadow: 0 2px 8px var(--shadow);
	}
	.map :global(.maplibregl-popup-content a) {
		font-weight: 600;
	}
	.map :global(.maplibregl-popup-content p) {
		margin: var(--space-1) 0 0;
		color: var(--muted);
		font-size: var(--text-sm);
	}
</style>
