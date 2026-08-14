<script lang="ts">
	import AppShell from '$lib/ui/AppShell.svelte';

	let { data } = $props();
</script>

<svelte:head><title>{data.project.name} · Lira</title></svelte:head>

<AppShell user={data.user} projectId={data.project.id} projectName={data.project.name} active="home">
	<h1>{data.project.name}</h1>
	{#if data.project.description}
		<p class="muted">{data.project.description}</p>
	{/if}
	<div class="counts">
		{#each data.pools as pool}
			<a class="card" href="/projects/{data.project.id}/{pool.path}">
				<div class="muted">{pool.title}</div>
				<strong>{pool.count}</strong>
			</a>
		{/each}
		<a class="card" href="/projects/{data.project.id}/docs">
			<div class="muted">文档</div>
			<strong>{data.docCount}</strong>
		</a>
	</div>
</AppShell>
