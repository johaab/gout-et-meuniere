<script lang="ts">
	// Cloudflare Turnstile bot check. It adds a hidden "cf-turnstile-response" field to the form.
	let { sitekey }: { sitekey: string } = $props();

	type Turnstile = {
		render: (el: HTMLElement, options: { sitekey: string; language: string }) => string;
		remove: (id: string) => void;
	};

	function widget(node: HTMLElement) {
		const w = window as unknown as { turnstile?: Turnstile };
		let id: string | undefined;
		const render = () => (id = w.turnstile!.render(node, { sitekey, language: 'fr' }));
		if (w.turnstile) render();
		else {
			const script = document.createElement('script');
			script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
			script.async = true;
			script.onload = render;
			document.head.appendChild(script);
		}
		return () => {
			if (id) w.turnstile?.remove(id);
		};
	}
</script>

<div {@attach widget}></div>
