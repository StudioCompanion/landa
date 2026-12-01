const FLICK_MS = 400;

type FrameSource = {
	src: string;
	srcset?: string;
	sizes?: string;
};

export function bindFlick(frameCount: number, onFrame: (index: number) => void) {
	if (frameCount < 2 || typeof window === 'undefined') return () => {};

	let index = 0;
	const timer = window.setInterval(() => {
		if (document.visibilityState === 'hidden') return;
		index = (index + 1) % frameCount;
		onFrame(index);
	}, FLICK_MS);

	return () => window.clearInterval(timer);
}

export function preloadFrames(frames: FrameSource[]) {
	return Promise.all(
		frames.map(
			(frame) =>
				new Promise<void>((resolve) => {
					const img = new Image();
					const finish = () => resolve();
					img.onload = () => {
						if (typeof img.decode === 'function') img.decode().then(finish, finish);
						else finish();
					};
					img.onerror = finish;
					if (frame.sizes) img.sizes = frame.sizes;
					if (frame.srcset) img.srcset = frame.srcset;
					img.src = frame.src;
				})
		)
	);
}
