<script lang="ts">
	import type { VisitStatus } from '#lib/enums.js';
	import { statusLabels } from '#lib/labels.js';

	let { status }: { status: VisitStatus } = $props();
</script>

<span class={['badge', status === 'open' && 'accent']}>{statusLabels[status]}</span>
