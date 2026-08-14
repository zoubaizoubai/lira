<script lang="ts">
	import { page } from '$app/state';
</script>

<main class="login sheet">
	<h1>{page.status}</h1>
	<p class="err">{page.error?.message ?? '出错了'}</p>
	<p><a href="/home">回项目列表</a></p>
</main>
