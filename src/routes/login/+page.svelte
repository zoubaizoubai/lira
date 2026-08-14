<script lang="ts">
	let { data } = $props();
</script>

<svelte:head><title>登录 · Lira</title></svelte:head>

<main class="login card">
	<h1>Lira</h1>
	<p class="muted">用 Linear 账号登录。之后只在这个页面里建需求、任务和缺陷。</p>
	{#if data.error}
		<p class="err">{data.error}</p>
	{/if}
	{#if data.configured}
		<p><a class="btn" href="/auth/linear/start">用 Linear 登录</a></p>
	{:else}
		<p class="err">先复制 <code>.env.example</code> 为 <code>.env</code>，填入 OAuth 应用和 SESSION_SECRET。</p>
	{/if}
</main>
