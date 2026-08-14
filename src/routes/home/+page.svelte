<script lang="ts">
	import { goto } from '$app/navigation';
	import { enhance } from '$app/forms';

	let { data, form } = $props();
</script>

<svelte:head><title>项目 · Lira</title></svelte:head>

<div class="shell">
	<aside class="side">
		<strong>Lira</strong>
		<nav>
			<a href="/">介绍</a>
			<a class="active" href="/home">项目</a>
		</nav>
		{#if data.user}
			<div class="user">
				<div>{data.user.name}</div>
				<form method="POST" action="/logout"><button class="ghost" type="submit">退出</button></form>
			</div>
		{/if}
	</aside>
	<main class="main">
		<h1>项目</h1>
		{#if data.team}
			<p class="muted">Team：{data.team.name}</p>
		{/if}
		{#if 'rateLimited' in data && data.rateLimited}
			<p class="err">Linear 请求过于频繁，请稍后再试。</p>
		{/if}
		<div class="grid">
			{#each data.projects as project (project.id)}
				<a class="card" href="/projects/{project.id}">
					<strong>{project.name}</strong>
					{#if project.description}<p class="muted">{project.description}</p>{/if}
				</a>
			{:else}
				<p class="muted">还没有项目。</p>
			{/each}
		</div>
		<section class="card" style="margin-top:1.5rem">
			<h2>新建项目</h2>
			{#if form?.error}<p class="err">{form.error}</p>{/if}
			<form
				method="POST"
				action="?/create"
				use:enhance={() =>
					async ({ result }) => {
						if (result.type === 'success' && result.data && 'id' in result.data) {
							await goto(`/projects/${result.data.id}`);
						}
					}}
			>
				<div class="row">
					<label>名称 <input name="name" required /></label>
					<label>说明 <input name="description" /></label>
				</div>
				<p><button type="submit">创建</button></p>
			</form>
		</section>
	</main>
</div>
