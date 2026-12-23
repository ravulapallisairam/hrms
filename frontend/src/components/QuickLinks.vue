<template>
	<div class="flex flex-col gap-5 my-4 w-full">
		<div class="text-lg font-medium text-gray-900">{{ title || __("Quick Links") }}</div>
		<div class="grid grid-cols-1 lg:grid-cols-3 gap-3">
			<motion.div v-for="(link, i) in items" :key="link.title"
				:initial="{ opacity: 0, y: 30 }" :animate="{ opacity: 1, y: 0 }"
				:transition="{ delay: i * 0.06, type: 'spring', stiffness: 200, damping: 20 }"
				:whilePress="{ scale: 0.97 }">
				<router-link :to="{ name: link.route }" @pointermove="tilt" @pointerleave="reset"
					class="ph-card flex items-center justify-between p-4 bg-white rounded-lg">
					<div class="flex items-center gap-3">
						<component :is="link.icon" class="h-5 w-5 text-gray-500" />
						<span class="text-base text-gray-800">{{ link.title }}</span>
					</div>
					<FeatherIcon name="chevron-right" class="h-5 w-5 text-gray-500" />
				</router-link>
			</motion.div>
		</div>
	</div>
</template>

<script setup>
import { motion } from "motion-v"
import { FeatherIcon } from "frappe-ui"

defineProps({
	title: { type: String, default: "" },
	items: { type: Array, required: true },
})

function tilt(e) {
	if (e.pointerType !== "mouse") return
	const el = e.currentTarget
	const box = el.getBoundingClientRect()
	el.style.setProperty("--ry", `${((e.clientX - box.left) / box.width - 0.5) * 14}deg`)
	el.style.setProperty("--rx", `${(0.5 - (e.clientY - box.top) / box.height) * 14}deg`)
}

function reset(e) {
	e.currentTarget.style.setProperty("--rx", "0deg")
	e.currentTarget.style.setProperty("--ry", "0deg")
}
</script>

<style scoped>
.ph-card {
	transform: perspective(600px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
	transition: transform 0.15s, box-shadow 0.2s;
}
.ph-card:hover { box-shadow: 0 14px 30px rgba(79, 70, 200, 0.25); }
</style>
