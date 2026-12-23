import { animate, stagger } from "motion-v"

export function enter(root, selector) {
	const items = root?.querySelectorAll(selector)
	if (!items?.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
	animate(
		items,
		{ opacity: [0, 1], y: [24, 0] },
		{ delay: stagger(0.08), type: "spring", stiffness: 180, damping: 20 }
	)
}
