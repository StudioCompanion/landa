import { stegaClean } from '@sanity/client/stega';
import { projectsFlickQuery, projectsQuery, settingsQuery } from '$lib/queries';
import { getServerSanityClient } from '$lib/sanity.server';

const FLICK_COUNT = 4;

function collectRefs(value: unknown, out: string[]) {
	const cleaned = stegaClean(value);
	if (typeof cleaned === 'string') {
		if (cleaned.startsWith('image-')) out.push(cleaned);
		return;
	}
	if (!Array.isArray(cleaned)) return;
	for (const item of cleaned) collectRefs(item, out);
}

// Overview image first, then images in the order they appear in the project.
// The same file is kept once. The cycle is at most four images.
function selectFlickRefs(overview: unknown, body: unknown, count = FLICK_COUNT): string[] {
	const ordered: string[] = [];
	collectRefs(overview, ordered);
	collectRefs(body, ordered);

	const unique: string[] = [];
	const seen = new Set<string>();
	for (const ref of ordered) {
		if (seen.has(ref)) continue;
		seen.add(ref);
		unique.push(ref);
		if (unique.length === count) break;
	}
	return unique;
}

export const load = async ({ locals, setHeaders }) => {
	if (locals.preview.enabled) {
		setHeaders({ 'Cache-Control': 'no-store' });
	}

	const sanity = getServerSanityClient(locals.preview);
	const settings = await sanity.fetch(settingsQuery);
	// Draft preview encodes strings. Clean before treating this as a real boolean,
	// and treat a missing value as off.
	const workFlicker = stegaClean(settings?.work_page_flicker) === true;
	const projects = await sanity.fetch(workFlicker ? projectsFlickQuery : projectsQuery);

	return {
		projects: (Array.isArray(projects) ? projects : []).map((project) => {
			const { flick_overview, flick_body, ...rest } = project ?? {};
			return {
				...rest,
				flick_refs: selectFlickRefs(flick_overview, workFlicker ? flick_body : null)
			};
		}),
		settings,
		workFlicker,
		preview: locals.preview.enabled
	};
};
