<script lang="ts">
	import type { Snippet } from 'svelte';
	import { POOLS } from '$lib/catalog';

	let {
		user,
		projectId,
		projectName,
		active,
		children
	}: {
		user: { name: string } | null;
		projectId?: string;
		projectName?: string;
		active: string;
		children: Snippet;
	} = $props();
</script>

<div class="shell">
	<aside class="side">
		<strong>Lira</strong>
		<nav>
			<a href="/">介绍</a>
			<a class:active={active === 'projects'} href="/home">项目</a>
			{#if projectId}
				<p class="muted" style="margin:0.75rem 0 0.25rem">{projectName}</p>
				<a class:active={active === 'home'} href="/projects/{projectId}">概览</a>
				{#each Object.values(POOLS) as pool (pool.id)}
					<a class:active={active === pool.path} href="/projects/{projectId}/{pool.path}">{pool.title}</a>
				{/each}
				<a class:active={active === 'docs'} href="/projects/{projectId}/docs">文档</a>
			{/if}
		</nav>
		{#if user}
			<div class="user">
				<div>{user.name}</div>
				<form method="POST" action="/logout"><button class="ghost" type="submit">退出</button></form>
			</div>
		{/if}
	</aside>
	<main class="main">
		{@render children()}
	</main>
</div>
