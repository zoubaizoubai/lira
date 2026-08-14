<script lang="ts">
	import { renderMarkdown } from '$lib/markdown';

	let { source = '' }: { source?: string | null } = $props();
	const html = $derived(renderMarkdown(source ?? ''));
</script>

{#if html}
	<div class="prose">{@html html}</div>
{:else}
	<p class="muted">没有内容。</p>
{/if}
