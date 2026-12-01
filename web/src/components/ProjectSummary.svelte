<script>
	import { imageBuilder } from '$lib/sanity';
	import { onMount, onDestroy } from 'svelte';
	import { bindFlick, preloadFrames } from '$lib/flickCycle';

	const SIZES = '(min-width: 2500px) 20vw, (min-width: 1700px) 25vw, (min-width: 1280px) 34vw, 50vw';
	const WIDTHS = [480, 800, 1200];

	export let project;
	export let index;
	export let flicker = false;

	let imageLoaded = false;
	let visible = false;
	let armed = false;
	let active = 0;
	let root;
	let reduceMotion = false;
	let cycle = 0;
	let stopFlick = () => {};

	function frameUrl(ref, maxEdge) {
		const size = ref.match(/-(\d+)x(\d+)-/);
		const sourceWidth = size ? Number(size[1]) : 0;
		const sourceHeight = size ? Number(size[2]) : 0;
		// Only set width. Setting both width and height makes the image CDN crop to that ratio.
		const width =
			sourceWidth > 0 && sourceHeight > sourceWidth
				? Math.max(1, Math.round(maxEdge * (sourceWidth / sourceHeight)))
				: maxEdge;
		return {
			url: imageBuilder.image({ asset: { _ref: ref } }).width(width).auto('format').url(),
			width
		};
	}

	function buildFrames(refs) {
		if (!Array.isArray(refs)) return [];
		return refs
			.filter((ref) => typeof ref === 'string' && ref.startsWith('image-'))
			.map((ref) => {
				const urls = WIDTHS.map((maxEdge) => frameUrl(ref, maxEdge));
				return {
					ref,
					src: urls[1].url,
					srcset: urls.map((item) => `${item.url} ${item.width}w`).join(', '),
					sizes: SIZES
				};
			});
	}

	$: frames = buildFrames(project?.flick_refs);

	function markLoaded() {
		imageLoaded = true;
	}

	function cancelFlick() {
		cycle += 1;
		stopFlick();
		stopFlick = () => {};
	}

	function onEnter() {
		cancelFlick();
		const token = cycle;
		if (!flicker || reduceMotion || frames.length < 2) return;
		const pending = frames;
		preloadFrames(pending).then(() => {
			if (token !== cycle) return;
			armed = true;
			stopFlick = bindFlick(pending.length, (frame) => {
				active = frame;
			});
		});
	}

	function onExit() {
		cancelFlick();
		active = 0;
		armed = false;
	}

	onMount(() => {
		reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const timeout = setTimeout(() => {
			visible = true;
		}, Math.min(index * 100, 2500));

		const first = root?.querySelector('.project-image');
		if (first instanceof HTMLImageElement && first.complete && first.naturalWidth) markLoaded();
		if (reduceMotion) {
			cancelFlick();
			active = 0;
			armed = false;
		}

		return () => {
			clearTimeout(timeout);
		};
	});

	onDestroy(cancelFlick);
</script>

<a
	class="work-box{visible ? ' visible' : ''}"
	href={`/work/${project.slug}`}
	bind:this={root}
	on:mouseenter={onEnter}
	on:mouseleave={onExit}
>
	<div class="project-summary" id="square">
		<div class="project-image-container" class:image-loaded={imageLoaded}>
			{#if frames.length}
				{#each frames as frame, i (frame.ref)}
					{#if i === 0 || armed}
						<img
							class="project-image"
							class:visible={i === active}
							src={frame.src}
							srcset={frame.srcset}
							sizes={frame.sizes}
							alt={i === active ? project.title : ''}
							decoding="async"
							loading={i === 0 && index >= 8 ? 'lazy' : 'eager'}
							on:load={() => {
								if (i === 0) markLoaded();
							}}
						/>
					{/if}
				{/each}
			{:else}
				<div class="placeholder-image">No image available</div>
			{/if}
		</div>
		<div class="project-description" id="caption">
			<span class="project-title">{project.title}</span>
		</div>
	</div>
</a>

<style>
	.project-image-container {
		opacity: 0;
	}

	.image-loaded {
		opacity: 1;
		transition: opacity 1s;
	}

	.project-summary {
		position: relative;
		border-right: 1px solid var(--grey);
		border-bottom: 1px solid var(--grey);
		box-sizing: content-box; /* Padding is outside the box */
	}

	.work-box {
		opacity: 0;
		text-decoration: none;
		filter: blur(4px);
		transition: opacity 0.65s ease-in-out, filter 0.25s ease-in-out;
	}

	.work-box.visible {
		opacity: 1;
		filter: blur(0px);
		transition: opacity 0.65s ease-in-out, filter 0.25s ease-in-out;
	}

	.work-box:hover .project-title {
		color: var(--red);
	}

	.project-description {
		text-align: left;
		color: var(--black);
		padding: var(--half-space);
		display: none;
	}

	.project-title {
		font-size: var(--font-size-mob-lg);
		font-family: var(--font-serif);
		margin: 0 auto;
		color: var(--black);
	}

	.project-summary::before {
			content: "";
			display: block;
			padding-top: 100%; /* This forces the container to maintain a square shape */
		}

	.project-image-container {
		position: absolute;
		top: var(--half-space);
		left: var(--half-space);
		right: var(--half-space);
		bottom: var(--half-space);
	}

	.project-image {
		position: absolute;
		top: 0;
		left: 0;
		display: none;
		width: 100%;
		height: calc(100% - var(--full-space));
		object-fit: contain;
		object-position: left top;
	}

	.project-image.visible {
		display: block;
	}

	.placeholder-image {
		width: 100%;
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
		background: #f5f5f5;
		color: #666;
	}

	.work-box .project-summary {
		border-right: 1px solid var(--grey);
	}

	.work-box:nth-of-type(2n) .project-summary {
		border-right: 0px solid transparent;
		margin-top: -1px;
	}

	.work-box:nth-of-type(2n) .project-summary {
		border-right: 1px solid var(--grey);
		margin-top: 0px;
	}

	/* Tablet and Desktop */
	@media (min-width: 800px) {
		.project-image-container {
			
		}

		:global(.project-image) {
			
		}

		.project-description {
			position: absolute;
			bottom: 0px;
			left: 0px;
			right: 0px;
			display: block;
		}

		.project-summary::before {
			content: "";
			display: block;
			padding-top: 100%; /* This forces the container to maintain a square shape */
		}

		.work-box .project-summary {
			border-right: 1px solid var(--grey);
		}

		.work-box:nth-of-type(2n) .project-summary {
			border-right: 1px solid var(--grey);
			margin-top: 0px;
		}

		.work-box:nth-of-type(4n) .project-summary {
			border-right: 0px solid transparent;
			margin-top: -1px;
		}

		.project-image-container {
			
		}
	}

	@media (min-width: 1280px) {
		.work-box:nth-of-type(4n) .project-summary {
			border-right: 1px solid var(--grey);
			margin-top: 0px;
		}
		.work-box:nth-of-type(5n) .project-summary {
			border-right: 1px solid var(--grey);
			/* margin-top: -1px; */
		}
	}

	/* Large Desktop */
	@media (min-width: 1700px) {
		/* .work-box:nth-of-type(4n) .project-summary {
			border-right: 1px solid transparent;
			margin-top: 0px;
		}
		.work-box:nth-of-type(5n) .project-summary {
			border-right: 1px solid var(--grey);
			margin-top: -1px;
		} */
		.project-image-container {
			
		}
	}
</style>
