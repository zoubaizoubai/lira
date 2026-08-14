<script lang="ts">
	import hand from '$lib/assets/taste/hand.jpg';
	import hero from '$lib/assets/taste/hero.jpg';
	import req from '$lib/assets/taste/req.jpg';

	let {
		error = null,
		configured = true,
		signedIn = false
	}: { error?: string | null; configured?: boolean; signedIn?: boolean } = $props();
</script>

<svelte:head>
	<title>Lira · 记在 Linear 上</title>
	<meta name="description" content="需求、任务、缺陷、文档。数据只存在你的 Linear。" />
</svelte:head>

<a class="skip" href="#records">跳到内容</a>

<div class="taste">
	<header class="nav">
		<a class="mark" href="/">Lira</a>
		<nav class="links" aria-label="页面">
			<a href="#records">记录</a>
			<a href="#daily">日常</a>
			<a href="#flow">写法</a>
			{#if signedIn}
				<a href="/home">项目</a>
			{/if}
		</nav>
		{@render connect()}
	</header>

	{#if error}
		<p class="banner" role="alert">{error}</p>
	{/if}

	<section class="hero">
		<img class="hero-photo" src={hero} alt="桌上的卷宗、钢笔，和一台打开看板的笔记本" />
		<div class="hero-wash"></div>
		<div class="hero-copy">
			<h1>记在 Linear 上。</h1>
			<p>需求、任务、缺陷、文档。没有子任务。</p>
			{@render connect()}
		</div>
	</section>

	<section class="trust" aria-label="存放位置">
		<p class="trust-line">数据只存在你的 Linear。</p>
		<ul class="trust-row">
			<li>Linear</li>
			<li>单人 OAuth</li>
			<li>一个团队</li>
		</ul>
	</section>

	<section id="records" class="records">
		<div class="records-head">
			<h2>四种记录。</h2>
			<p>它们互斥。每条只属于其中一种，各自一块地方。</p>
		</div>
		<div class="bento">
			<figure class="cell visual">
				<img src={req} alt="手写的产品需求纸页和一支钢笔" />
				<figcaption>
					<strong>需求</strong>
					<span>要做成什么</span>
				</figcaption>
			</figure>
			<div class="cell">
				<strong>任务</strong>
				<span>正在做的事</span>
			</div>
			<div class="cell">
				<strong>缺陷</strong>
				<span>坏了什么</span>
			</div>
			<div class="cell">
				<strong>文档</strong>
				<span>项目说明</span>
			</div>
		</div>
	</section>

	<section id="daily" class="daily">
		<div class="daily-copy">
			<h2>一次日常。</h2>
			<ul>
				<li>保存描述</li>
				<li>改类型</li>
				<li>拖看板</li>
			</ul>
		</div>
	</section>

	<section id="flow" class="flow">
		<div class="flow-list">
			<h2>从写到拖。</h2>
			<ol>
				<li>写需求</li>
				<li>拆任务</li>
				<li>记缺陷</li>
				<li>存文档</li>
			</ol>
		</div>
		<figure class="flow-media">
			<img src={hand} alt="手从一叠纸里抽出一张空白卡片" />
			<figcaption>开始一次</figcaption>
		</figure>
	</section>

	<section class="close">
		<h2>今天开始记。</h2>
		<p>连接你的 Linear，打开第一个项目。</p>
		{@render connect('light')}
	</section>
</div>

{#snippet connect(kind = '')}
	{#if signedIn}
		<a class={['cta', kind]} href="/home">打开项目</a>
	{:else if configured}
		<a class={['cta', kind]} href="/auth/linear/start">连接 Linear</a>
	{:else}
		<span class={['cta', kind]}>先配置 .env</span>
	{/if}
{/snippet}

<style>
	.taste {
		--paper: #f4f1ea;
		--ink: #1c1917;
		--muted: #6b6560;
		--line: #ddd6cb;
		--forest: #3d6b4f;
		--forest-ink: #f4f1ea;
		--radius: 8px;
		color: var(--ink);
		background: var(--paper);
		min-height: 100dvh;
	}

	.skip {
		position: absolute;
		left: 1rem;
		top: -3rem;
		z-index: 20;
		background: var(--ink);
		color: var(--paper);
		padding: 0.4rem 0.7rem;
		border-radius: var(--radius);
	}
	.skip:focus {
		top: 0.75rem;
	}
	.banner {
		margin: 0;
		padding: 0.75rem 1.5rem;
		background: #fdebec;
		color: #9f2f2d;
		text-align: center;
	}

	.nav {
		position: sticky;
		top: 0;
		z-index: 10;
		height: 64px;
		display: flex;
		align-items: center;
		gap: 1.5rem;
		padding: 0 1.5rem;
		background: color-mix(in srgb, var(--paper) 92%, transparent);
		backdrop-filter: blur(12px);
		border-bottom: 1px solid var(--line);
	}
	.mark {
		font-family: 'SF Pro Display', 'PingFang SC', 'Noto Sans SC', sans-serif;
		font-size: 1.15rem;
		font-weight: 600;
		letter-spacing: -0.03em;
		color: var(--ink);
		text-decoration: none;
	}
	.links {
		display: flex;
		gap: 1.25rem;
		margin-left: auto;
	}
	.links a {
		color: var(--muted);
		text-decoration: none;
		font-size: 0.92rem;
	}
	.links a:hover {
		color: var(--ink);
		text-decoration: none;
	}
	.nav .cta {
		margin-left: 0.5rem;
	}

	.cta {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		white-space: nowrap;
		background: var(--forest);
		color: var(--forest-ink);
		text-decoration: none;
		padding: 0.55rem 1rem;
		border-radius: 999px;
		font-size: 0.92rem;
	}
	.cta:hover {
		text-decoration: none;
		filter: brightness(1.08);
	}
	.cta:active {
		transform: scale(0.98);
	}
	.cta.light {
		background: var(--paper);
		color: var(--ink);
	}

	.hero {
		position: relative;
		min-height: calc(100dvh - 64px);
		display: flex;
		align-items: flex-end;
		padding: 0 1.5rem 4rem;
		overflow: hidden;
	}
	.hero-photo {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.hero-wash {
		position: absolute;
		inset: 0;
		background: linear-gradient(
			180deg,
			rgb(28 25 23 / 0.05) 30%,
			rgb(28 25 23 / 0.55) 78%,
			rgb(28 25 23 / 0.72)
		);
	}
	.hero-copy {
		position: relative;
		max-width: 38rem;
	}
	.hero-copy h1 {
		margin: 0 0 0.6rem;
		color: #f4f1ea;
		font-size: clamp(2.4rem, 5vw, 4.2rem);
		font-weight: 600;
		letter-spacing: -0.04em;
		line-height: 1.08;
	}
	.hero-copy p {
		margin: 0 0 1.25rem;
		color: #ece7df;
		font-size: 1.05rem;
		max-width: 28rem;
	}

	.trust {
		padding: 6rem 1.5rem;
		text-align: center;
	}
	.trust-line {
		margin: 0 0 1.5rem;
		font-size: clamp(1.6rem, 3vw, 2.2rem);
		font-weight: 600;
		letter-spacing: -0.03em;
	}
	.trust-row {
		display: flex;
		justify-content: center;
		gap: 2rem;
		list-style: none;
		margin: 0;
		padding: 0;
		color: var(--muted);
		font-size: 0.95rem;
	}

	.records {
		padding: 2rem 1.5rem 6rem;
		max-width: 1120px;
		margin: 0 auto;
	}
	.records-head {
		max-width: 36rem;
		margin-bottom: 1.75rem;
	}
	.records-head h2,
	.daily-copy h2,
	.flow-list h2,
	.close h2 {
		margin: 0 0 0.5rem;
		font-size: clamp(2rem, 4vw, 3rem);
		letter-spacing: -0.04em;
		line-height: 1.1;
		font-weight: 600;
	}
	.records-head p {
		margin: 0;
		color: var(--muted);
		max-width: 36rem;
	}
	.bento {
		display: grid;
		grid-template-columns: 1.3fr 1fr;
		grid-template-rows: repeat(3, minmax(5.5rem, auto));
		gap: 0;
		border: 1px solid var(--line);
		border-radius: var(--radius);
		overflow: hidden;
		background: #fffdf8;
	}
	.cell {
		padding: 1.25rem 1.35rem;
		border-top: 1px solid var(--line);
		display: grid;
		align-content: center;
		gap: 0.25rem;
	}
	.cell strong {
		font-size: 1.15rem;
		letter-spacing: -0.02em;
	}
	.cell span {
		color: var(--muted);
		font-size: 0.95rem;
	}
	.cell.visual {
		grid-row: 1 / span 3;
		border-top: 0;
		border-right: 1px solid var(--line);
		padding: 0;
		display: flex;
		flex-direction: column;
	}
	.cell.visual img {
		width: 100%;
		flex: 1;
		object-fit: cover;
		min-height: 14rem;
		display: block;
	}
	.cell.visual figcaption {
		padding: 1rem 1.15rem 1.1rem;
		display: grid;
		gap: 0.15rem;
	}
	.bento .cell:nth-child(2) {
		border-top: 0;
	}

	.daily {
		max-width: 1120px;
		margin: 0 auto;
		padding: 2rem 1.5rem 6rem;
	}
	.daily-copy {
		max-width: 28rem;
	}
	.daily-copy ul {
		list-style: none;
		margin: 1.25rem 0 0;
		padding: 0;
	}
	.daily-copy li {
		padding: 0.85rem 0;
		border-bottom: 1px solid var(--line);
		font-size: 1.15rem;
	}

	.flow {
		display: grid;
		grid-template-columns: 1.1fr 0.9fr;
		min-height: 28rem;
	}
	.flow-list {
		padding: 4rem 3rem;
		background: #efe8dc;
	}
	.flow-list ol {
		list-style: none;
		margin: 1.5rem 0 0;
		padding: 0;
	}
	.flow-list li {
		font-size: clamp(1.8rem, 3vw, 2.4rem);
		letter-spacing: -0.03em;
		padding: 0.7rem 0;
		border-bottom: 1px solid color-mix(in srgb, var(--ink) 12%, transparent);
	}
	.flow-media {
		margin: 0;
		background: var(--forest);
		display: grid;
		place-content: center;
		padding: 2.5rem;
		gap: 0.75rem;
	}
	.flow-media img {
		width: min(100%, 22rem);
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: 4px;
		display: block;
	}
	.flow-media figcaption {
		color: var(--forest-ink);
		font-size: 0.9rem;
		justify-self: end;
	}

	.close {
		background: var(--forest);
		color: var(--forest-ink);
		text-align: center;
		padding: 7rem 1.5rem;
	}
	.close h2 {
		color: var(--forest-ink);
	}
	.close p {
		margin: 0 0 1.5rem;
		color: color-mix(in srgb, var(--forest-ink) 80%, var(--forest));
	}

	@media (prefers-reduced-motion: no-preference) {
		.hero-copy,
		.trust,
		.records-head,
		.bento,
		.daily-copy,
		.flow-list,
		.close h2 {
			animation: rise 0.7s cubic-bezier(0.16, 1, 0.3, 1) both;
			animation-timeline: view();
			animation-range: entry 0% entry 35%;
		}
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(16px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}

	@media (max-width: 768px) {
		.links {
			display: none;
		}
		.nav {
			padding: 0 1rem;
		}
		.nav .cta {
			margin-left: auto;
		}
		.hero {
			padding: 0 1rem 3rem;
			min-height: calc(100dvh - 64px);
		}
		.hero-copy h1 {
			font-size: clamp(2rem, 9vw, 2.6rem);
		}
		.trust-row {
			flex-direction: column;
			gap: 0.5rem;
		}
		.bento,
		.daily,
		.flow {
			grid-template-columns: 1fr;
		}
		.cell.visual {
			grid-row: auto;
			border-right: 0;
		}
		.bento .cell:nth-child(2) {
			border-top: 1px solid var(--line);
		}
		.flow-list {
			padding: 3rem 1.25rem;
		}
		.daily,
		.records {
			padding-bottom: 3.5rem;
		}
	}
</style>
