<script lang="ts">
	import type { Snippet } from 'svelte';
	import { POOLS } from '$lib/catalog';
	import BrandMark from '$lib/ui/BrandMark.svelte';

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

<a class="skip-work" href="#work">跳到内容</a>
<div class="shell">
	<aside class="side">
		<BrandMark />
		<nav>
			<a href="/">介绍</a>
			<a class:active={active === 'projects'} href="/home">项目</a>
			{#if projectId}
				<div class="nav-project">
					<p class="nav-kicker">当前项目</p>
					<p class="nav-project-name">{projectName}</p>
					<a class:active={active === 'home'} href="/projects/{projectId}">概览</a>
					{#each Object.values(POOLS) as pool (pool.id)}
						<a class:active={active === pool.path} href="/projects/{projectId}/{pool.path}">{pool.title}</a>
					{/each}
					<a class:active={active === 'docs'} href="/projects/{projectId}/docs">文档</a>
				</div>
			{/if}
		</nav>
		{#if user}
			<div class="user">
				<div class="user-name">{user.name}</div>
				<form method="POST" action="/logout"><button class="ghost" type="submit">退出</button></form>
			</div>
		{/if}
	</aside>
	<main id="work" class="main">
		{@render children()}
	</main>
</div>
