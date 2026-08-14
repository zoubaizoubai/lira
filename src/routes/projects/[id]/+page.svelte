<script lang="ts">
	import AppShell from '$lib/ui/AppShell.svelte';

	let { data } = $props();
</script>

<svelte:head><title>{data.project.name} · Lira</title></svelte:head>

<AppShell user={data.user} projectId={data.project.id} projectName={data.project.name} active="home">
	<div class="page-head">
		<div>
			<h1>{data.project.name}</h1>
			{#if data.project.description}
				<p class="lede muted">{data.project.description}</p>
			{/if}
		</div>
	</div>
	<div class="stats">
		{#each data.pools as pool (pool.id)}
			<a href="/projects/{data.project.id}/{pool.path}">
				<span class="stat-n">{pool.count}</span>
				<span class="stat-l muted">{pool.title}</span>
			</a>
		{/each}
		<a href="/projects/{data.project.id}/docs">
			<span class="stat-n">{data.docCount}</span>
			<span class="stat-l muted">文档</span>
		</a>
	</div>
</AppShell>
