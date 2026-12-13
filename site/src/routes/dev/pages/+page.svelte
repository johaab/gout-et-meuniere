<script lang="ts">
	import { devRoleLabels, devRoles } from '#lib/dev.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// Real viewport sizes, shown at half scale.
	const frames = [
		{ name: 'Téléphone', width: 390, height: 844 },
		{ name: 'Ordinateur', width: 1280, height: 800 }
	];
	const scale = 0.5;
</script>

<main class="gallery">
	<h1>Toutes les pages ({data.pages.length})</h1>
	<p class="hint">Page de développement uniquement. Les cadres se chargent en défilant.</p>
	<nav class="roles" aria-label="Voir le site en tant que">
		<span>Voir le site en tant que</span>
		{#each devRoles as r (r)}
			<!-- Full reload so every frame picks up the new role. -->
			<a
				href="?role={r}"
				data-sveltekit-reload
				class={['button', r !== data.role && 'secondary']}
				aria-current={r === data.role ? 'true' : undefined}
			>
				{devRoleLabels[r]}
			</a>
		{/each}
	</nav>

	{#each data.pages as p (p.path)}
		<section>
			<h2>
				<a href={p.path} target="_blank" rel="noopener">{p.title}</a>
				<span class="hint">{p.path}</span>
			</h2>
			<div class="frames">
				{#each frames as f (f.name)}
					<figure style:width="{f.width * scale}px" style:height="{f.height * scale}px">
						<iframe
							src={p.path}
							title="{p.title}, {f.name}"
							loading="lazy"
							width={f.width}
							height={f.height}
							style:transform="scale({scale})"
						></iframe>
						<figcaption class="hint">{f.name}</figcaption>
					</figure>
				{/each}
			</div>
		</section>
	{/each}
</main>

<style>
	.roles {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2);
	}
	.gallery {
		padding: var(--space-4);
		display: grid;
		gap: var(--space-5);
	}
	section {
		display: grid;
		gap: var(--space-2);
	}
	.frames {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: var(--space-4);
	}
	figure {
		position: relative;
		margin: 0 0 var(--space-4);
		border: 1px solid var(--line);
		border-radius: var(--radius);
		overflow: hidden;
		background: #fff;
	}
	iframe {
		border: 0;
		transform-origin: 0 0;
	}
	figcaption {
		position: absolute;
		bottom: calc(-1 * var(--space-4));
	}
</style>
