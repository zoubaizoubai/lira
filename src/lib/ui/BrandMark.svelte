<script lang="ts">
	let { href = '/' }: { href?: string } = $props();
</script>

<a class="brand" {href}>
	<svg class="glyph" viewBox="0 0 32 32" fill="none" aria-hidden="true">
		<path d="M8 5h10v15H8z" fill="currentColor" fill-opacity="0.16" />
		<path d="M8 20h16v7H8z" fill="currentColor" fill-opacity="0.08" />
		<path d="M8 5h10v15H8z" stroke="currentColor" stroke-width="1.6" />
		<path d="M8 20h16v7H8z" stroke="currentColor" stroke-width="1.6" />
		<path d="M8 20h10v7" stroke="currentColor" stroke-width="1.6" />
		<path class="rule" d="M18 14h9" stroke-width="1.8" stroke-linecap="square" />
	</svg>
	<span>Lira</span>
</a>

<style>
	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		color: inherit;
		text-decoration: none;
		font-weight: 700;
		letter-spacing: -0.04em;
	}
	.brand:hover {
		text-decoration: none;
	}
	.glyph {
		width: 1.8rem;
		height: 1.8rem;
		display: block;
		flex: none;
	}
	.rule {
		stroke: var(--forest, #3d6b4f);
	}
</style>
