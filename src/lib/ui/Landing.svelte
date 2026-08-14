<script lang="ts">
	import { gsap } from 'gsap';
	import { ScrollTrigger } from 'gsap/ScrollTrigger';
	import type { Attachment } from 'svelte/attachments';
	import BrandMark from '$lib/ui/BrandMark.svelte';
	import hand from '$lib/assets/taste/hand.jpg';
	import hero from '$lib/assets/taste/hero.jpg';
	import req from '$lib/assets/taste/req.jpg';

	let {
		error = null,
		configured = true,
		signedIn = false
	}: { error?: string | null; configured?: boolean; signedIn?: boolean } = $props();

	const scrubWords = ['数据', '只存在', '你的', 'Linear', '。', '没有', '子任务', '。', '没有', '第二份库', '。'];
	const marquee = ['需求', '任务', '缺陷', '文档', 'Linear', '单人 OAuth', '一个团队'];
	const shots = [
		{ src: req, alt: '手写的产品需求纸页和一支钢笔' },
		{ src: hand, alt: '手从一叠纸里抽出一张空白卡片' },
		{ src: hero, alt: '桌上的卷宗和打开看板的笔记本' },
		{ src: req, alt: '铺开的需求纸页' }
	];

	const motion: Attachment = (node) => {
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduce) return;

		gsap.registerPlugin(ScrollTrigger);
		const ctx = gsap.context(() => {
			const words = gsap.utils.toArray<HTMLElement>('[data-scrub] span');
			gsap.set(words, { opacity: 0.1 });
			gsap.to(words, {
				opacity: 1,
				stagger: 0.12,
				ease: 'none',
				scrollTrigger: {
					trigger: '[data-scrub]',
					start: 'top 78%',
					end: 'center 42%',
					scrub: true
				}
			});

			gsap.matchMedia().add('(min-width: 769px)', () => {
				ScrollTrigger.create({
					trigger: '[data-pin]',
					start: 'top top',
					end: 'bottom bottom',
					pin: '[data-pin-title]',
					pinSpacing: false
				});
			});
		}, node);

		return () => ctx.revert();
	};
</script>

<svelte:head>
	<title>Lira · 记在 Linear 上</title>
	<meta name="description" content="需求、任务、缺陷、文档。数据只存在你的 Linear。" />
</svelte:head>

<a class="skip" href="#records">跳到内容</a>

<main class="page" {@attach motion}>
	<header class="nav-wrap">
		<div class="nav">
			<BrandMark />
			<nav class="links" aria-label="页面">
				<a href="#records">记录</a>
				<a href="#daily">日常</a>
				<a href="#flow">写法</a>
				{#if signedIn}
					<a href="/home">项目</a>
				{/if}
			</nav>
			{@render connect('nav')}
		</div>
	</header>

	{#if error}
		<p class="banner" role="alert">{error}</p>
	{/if}

	<section class="hero">
		<img class="hero-photo" src={hero} alt="桌上的卷宗、钢笔，和一台打开看板的笔记本" />
		<div class="hero-wash"></div>
		<div class="hero-copy">
			<h1>
				需求、任务、缺陷
				<br />
				记在你自己的 Linear。
			</h1>
			<p>没有子任务。数据只存在你的 Linear。</p>
			<div class="hero-ctas">
				{@render connect('primary')}
				<a class="cta ghost" href="#records">看四种记录</a>
			</div>
		</div>
	</section>

	<section class="marquee" aria-hidden="true">
		<div class="marquee-track">
			{#each [0, 1] as copy (copy)}
				{#each marquee as item (copy + item)}
					<span>{item}</span>
				{/each}
			{/each}
		</div>
	</section>

	<section id="records" class="interest">
		<div class="bento">
			<figure class="cell visual">
				<img src={req} alt="手写的产品需求纸页和一支钢笔" />
				<figcaption>
					<strong>需求</strong>
					<span>要做成什么</span>
				</figcaption>
			</figure>
			<div class="cell wide">
				<strong>任务</strong>
				<span>正在做的事。写完就拖。</span>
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
		<h2>
			一次日常
			<span class="inline-shot" style:background-image="url({hand})"></span>
			从写到拖
		</h2>
		<div class="acc" aria-label="日常动作">
			<article class="acc-item">
				<img src={hero} alt="" />
				<div class="acc-copy">
					<strong>保存描述</strong>
					<p>正文写在卡片上，直接进 Linear。</p>
				</div>
			</article>
			<article class="acc-item">
				<img src={req} alt="" />
				<div class="acc-copy">
					<strong>改类型</strong>
					<p>需求、任务、缺陷互斥，一条只属一种。</p>
				</div>
			</article>
			<article class="acc-item">
				<img src={hand} alt="" />
				<div class="acc-copy">
					<strong>拖看板</strong>
					<p>状态跟着走，没有工时，没有子任务。</p>
				</div>
			</article>
		</div>
	</section>

	<section class="scrub" data-scrub>
		<p>
			{#each scrubWords as word, i (i)}
				<span>{word}</span>
			{/each}
		</p>
	</section>

	<section id="flow" class="desire" data-pin>
		<div class="desire-title" data-pin-title>
			<h2>从写到拖</h2>
			<p>写需求，拆任务，记缺陷，存文档。四种记录，一块看板。</p>
		</div>
		<div class="desire-gallery">
			{#each shots as shot, i (i)}
				<figure>
					<img src={shot.src} alt={shot.alt} />
				</figure>
			{/each}
		</div>
	</section>

	<section class="close">
		<h2>今天开始记。</h2>
		<p>连接你的 Linear，打开第一个项目。</p>
		{@render connect('primary')}
	</section>

	<footer class="foot">
		<a href="/">Lira</a>
		{#if signedIn}
			<a href="/home">项目</a>
		{/if}
		<span>数据只存在你的 Linear</span>
	</footer>
</main>

{#snippet connect(kind = 'primary')}
	{#if signedIn}
		<a class={['cta', kind]} href="/home">打开项目</a>
	{:else if configured}
		<a class={['cta', kind]} href="/auth/linear/start">连接 Linear</a>
	{:else}
		<span class={['cta', kind, 'dead']}>先配置 .env</span>
	{/if}
{/snippet}

<style>
	.page {
		--bg: #f4f1ea;
		--paper: #fffdf8;
		--ink: #1c1917;
		--forest: #3d6b4f;
		--muted: #6b6560;
		--line: #ddd6cb;
		--cta: #3d6b4f;
		--cta-ink: #f4f1ea;
		overflow-x: hidden;
		width: 100%;
		max-width: 100%;
		min-height: 100dvh;
		background: var(--bg);
		color: var(--ink);
		font-family: Satoshi, 'PingFang SC', 'Noto Sans SC', sans-serif;
	}

	.skip {
		position: absolute;
		left: 1rem;
		top: -3rem;
		z-index: 40;
		background: var(--cta);
		color: var(--cta-ink);
		padding: 0.4rem 0.7rem;
		border-radius: 999px;
	}
	.skip:focus {
		top: 0.75rem;
	}

	.banner {
		margin: 0;
		padding: 0.85rem 1.5rem;
		background: #3a1616;
		color: #f3c4c4;
		text-align: center;
	}

	.nav-wrap {
		position: fixed;
		top: 1rem;
		left: 0;
		right: 0;
		z-index: 20;
		display: flex;
		justify-content: center;
		padding: 0 1rem;
		pointer-events: none;
	}
	.nav {
		pointer-events: auto;
		display: flex;
		align-items: center;
		gap: 1.25rem;
		min-height: 56px;
		padding: 0.35rem 0.4rem 0.35rem 0.85rem;
		border: 1px solid rgb(28 25 23 / 0.1);
		border-radius: 999px;
		background: rgb(244 241 234 / 0.82);
		backdrop-filter: blur(18px);
		box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.55);
		color: var(--ink);
	}
	.links {
		display: flex;
		gap: 1.1rem;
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

	.cta {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		white-space: nowrap;
		background: var(--cta);
		color: var(--cta-ink);
		text-decoration: none;
		padding: 0.7rem 1.15rem;
		border-radius: 999px;
		font-size: 0.95rem;
		font-weight: 500;
		border: 1px solid transparent;
		transition: transform 0.2s ease, filter 0.2s ease;
	}
	.cta:hover {
		text-decoration: none;
		filter: brightness(0.94);
	}
	.cta:active {
		transform: scale(0.98);
	}
	.cta.nav {
		padding: 0.55rem 0.95rem;
		font-size: 0.88rem;
	}
	.hero .cta.ghost {
		background: transparent;
		color: #f4f1ea;
		border-color: rgb(244 241 234 / 0.45);
	}
	.cta.ghost {
		background: transparent;
		color: var(--ink);
		border-color: color-mix(in srgb, var(--ink) 22%, transparent);
	}
	.cta.dead {
		opacity: 0.55;
		cursor: not-allowed;
	}

	.hero {
		position: relative;
		min-height: 100dvh;
		display: flex;
		align-items: center;
		justify-content: center;
		text-align: center;
		padding: 7rem 1.5rem 5rem;
		overflow: hidden;
	}
	.hero-photo {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		filter: grayscale(0.25) contrast(1.08);
	}
	.hero-wash {
		position: absolute;
		inset: 0;
		background:
			radial-gradient(ellipse at 50% 42%, rgb(14 13 12 / 0.18), rgb(14 13 12 / 0.78) 72%),
			linear-gradient(180deg, rgb(14 13 12 / 0.2), rgb(14 13 12 / 0.88));
	}
	.hero-copy {
		position: relative;
		width: min(100%, 72rem);
	}
	.hero-copy h1 {
		margin: 0 auto 1rem;
		max-width: 72rem;
		font-size: clamp(3rem, 5vw, 5.5rem);
		font-weight: 700;
		letter-spacing: -0.045em;
		line-height: 1.05;
		color: #f4f1ea;
	}
	.hero-copy p {
		margin: 0 auto 1.6rem;
		max-width: 34rem;
		color: #ece7df;
		font-size: 1.08rem;
	}
	.hero .cta {
		background: var(--forest);
		color: var(--cta-ink);
	}
	.hero-ctas {
		display: flex;
		justify-content: center;
		gap: 0.75rem;
		flex-wrap: wrap;
	}

	.marquee {
		border-top: 1px solid var(--line);
		border-bottom: 1px solid var(--line);
		overflow: hidden;
		padding: 1.15rem 0;
	}
	.marquee-track {
		display: flex;
		width: max-content;
		gap: 3.5rem;
		font-size: clamp(1.6rem, 3vw, 2.4rem);
		font-weight: 700;
		letter-spacing: -0.04em;
		white-space: nowrap;
		animation: drift 28s linear infinite;
	}
	.marquee-track span {
		color: var(--muted);
	}
	@keyframes drift {
		to {
			transform: translateX(-50%);
		}
	}

	.interest {
		padding: 8rem 1.5rem;
		max-width: 1200px;
		margin: 0 auto;
	}
	.bento {
		display: grid;
		grid-template-columns: 2fr 1fr 1fr;
		grid-template-rows: minmax(12rem, 1fr) minmax(12rem, 1fr);
		grid-auto-flow: dense;
		gap: 0;
		min-height: 34rem;
		overflow: hidden;
		border: 1px solid var(--line);
	}
	.cell {
		padding: 1.5rem 1.4rem;
		border-left: 1px solid var(--line);
		border-top: 1px solid var(--line);
		display: grid;
		align-content: end;
		gap: 0.35rem;
		background: var(--paper);
		overflow: hidden;
		transition: transform 0.7s ease;
	}
	.cell:hover {
		transform: scale(1.02);
	}
	.cell strong {
		font-size: 1.35rem;
		letter-spacing: -0.03em;
	}
	.cell span {
		color: var(--muted);
	}
	.cell.visual {
		grid-row: 1 / span 2;
		border: 0;
		padding: 0;
		align-content: stretch;
	}
	.cell.visual:hover,
	.cell.wide:hover {
		transform: none;
	}
	.cell.visual img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
		transition: transform 0.7s ease;
	}
	.cell.visual:hover img {
		transform: scale(1.05);
	}
	.cell.visual figcaption {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		padding: 1.2rem 1.25rem;
		background: linear-gradient(transparent, rgb(14 13 12 / 0.78));
		display: grid;
		gap: 0.15rem;
	}
	.cell.visual {
		position: relative;
	}
	.cell.wide {
		grid-column: 2 / span 2;
		border-top: 0;
	}
	.bento .cell:nth-child(3) {
		border-top: 1px solid var(--line);
	}

	.daily {
		padding: 8rem 1.5rem 4rem;
		max-width: 1200px;
		margin: 0 auto;
	}
	.daily h2 {
		margin: 0 0 2rem;
		font-size: clamp(2.4rem, 5vw, 4.4rem);
		letter-spacing: -0.045em;
		line-height: 1.05;
		font-weight: 700;
		max-width: 18ch;
	}
	.inline-shot {
		display: inline-block;
		width: 5.5rem;
		height: 2.35rem;
		margin: 0 0.45rem;
		border-radius: 999px;
		background-size: cover;
		background-position: center;
		vertical-align: middle;
	}
	.acc {
		display: flex;
		height: 72vh;
		min-height: 28rem;
		overflow: hidden;
		border: 1px solid var(--line);
	}
	.acc-item {
		position: relative;
		flex: 1;
		overflow: hidden;
		outline: none;
		transition: flex 0.7s cubic-bezier(0.16, 1, 0.3, 1);
	}
	.acc-item + .acc-item {
		border-left: 1px solid var(--line);
	}
	.acc-item img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		filter: grayscale(0.35) contrast(1.08);
		transition: transform 0.7s ease, filter 0.7s ease;
	}
	.acc-item:hover,
	.acc-item:focus-within {
		flex: 3.1;
	}
	.acc-item:hover img,
	.acc-item:focus-within img {
		transform: scale(1.05);
		filter: grayscale(0.05) contrast(1.05);
	}
	.acc-copy {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		padding: 1.4rem 1.25rem;
		background: linear-gradient(transparent, rgb(14 13 12 / 0.82));
	}
	.acc-copy strong {
		display: block;
		font-size: 1.35rem;
		letter-spacing: -0.03em;
	}
	.acc-copy p {
		margin: 0.35rem 0 0;
		color: var(--muted);
		max-width: 22rem;
	}

	.scrub {
		padding: 10rem 1.5rem;
		max-width: 56rem;
		margin: 0 auto;
	}
	.scrub p {
		margin: 0;
		font-size: clamp(2.2rem, 5vw, 4rem);
		font-weight: 700;
		letter-spacing: -0.04em;
		line-height: 1.18;
	}
	.scrub span {
		display: inline-block;
		margin-right: 0.35em;
	}

	.desire {
		display: grid;
		grid-template-columns: 1fr 1fr;
		align-items: start;
	}
	.desire-title {
		padding: 20vh 8vw 20vh 6vw;
	}
	.desire-title h2 {
		margin: 0 0 1rem;
		font-size: clamp(2.8rem, 5vw, 5rem);
		letter-spacing: -0.05em;
		line-height: 1;
	}
	.desire-title p {
		margin: 0;
		color: var(--muted);
		max-width: 22rem;
		font-size: 1.1rem;
	}
	.desire-gallery figure {
		margin: 0;
		height: 92vh;
		overflow: hidden;
	}
	.desire-gallery img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		filter: grayscale(0.2) contrast(1.08);
		transition: transform 0.7s ease;
	}
	.desire-gallery figure:hover img {
		transform: scale(1.05);
	}

	.close {
		text-align: center;
		padding: 12rem 1.5rem 8rem;
		background: var(--forest);
		color: var(--cta-ink);
	}
	.close h2 {
		margin: 0 0 0.8rem;
		font-size: clamp(3rem, 6vw, 6rem);
		letter-spacing: -0.05em;
		line-height: 0.95;
		color: var(--cta-ink);
	}
	.close p {
		margin: 0 0 1.8rem;
		color: color-mix(in srgb, var(--cta-ink) 78%, var(--forest));
		font-size: 1.1rem;
	}
	.close .cta {
		background: var(--paper);
		color: var(--ink);
	}

	.foot {
		display: flex;
		gap: 1.5rem;
		align-items: center;
		padding: 1.5rem 2rem 2rem;
		color: var(--muted);
		font-size: 0.9rem;
	}
	.foot a {
		color: var(--ink);
		text-decoration: none;
	}

	@media (prefers-reduced-motion: reduce) {
		.marquee-track {
			animation: none;
		}
		.cell,
		.acc-item,
		.acc-item img,
		.desire-gallery img,
		.cell.visual img {
			transition: none;
		}
	}

	@media (max-width: 768px) {
		.links {
			display: none;
		}
		.nav {
			width: 100%;
			justify-content: space-between;
		}
		.hero {
			padding: 6.5rem 1rem 3.5rem;
			align-items: flex-end;
			text-align: left;
		}
		.hero-copy h1 {
			font-size: clamp(2.3rem, 11vw, 3.2rem);
		}
		.hero-ctas {
			justify-content: flex-start;
		}
		.interest,
		.daily {
			padding: 4rem 1rem;
		}
		.bento,
		.desire {
			grid-template-columns: 1fr;
			grid-template-rows: none;
			min-height: 0;
		}
		.cell.visual,
		.cell.wide {
			grid-column: auto;
			grid-row: auto;
		}
		.cell.visual {
			min-height: 16rem;
		}
		.cell.wide,
		.cell {
			border-left: 0;
		}
		.daily h2 {
			max-width: none;
		}
		.inline-shot {
			width: 3.6rem;
			height: 1.6rem;
		}
		.acc {
			flex-direction: column;
			height: auto;
		}
		.acc-item {
			min-height: 14rem;
		}
		.acc-item + .acc-item {
			border-left: 0;
			border-top: 1px solid var(--line);
		}
		.scrub {
			padding: 5rem 1rem;
		}
		.desire-title {
			padding: 4rem 1.2rem 1.5rem;
		}
		.desire-gallery figure {
			height: 60vh;
		}
		.close {
			padding: 6rem 1rem 4.5rem;
		}
	}
</style>
