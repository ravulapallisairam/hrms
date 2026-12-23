<template>
	<div ref="host" class="three-scene" aria-hidden="true"></div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue"
import * as THREE from "three"

const host = ref(null)
let cleanup = () => {}

onMounted(() => {
	const el = host.value
	let renderer
	try {
		renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
	} catch {
		return // no WebGL: the gradient panel stays as it is
	}
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
	el.appendChild(renderer.domElement)

	const scene = new THREE.Scene()
	const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100)
	camera.position.z = 9

	const material = (opacity) =>
		new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity })
	const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(1.4, 0.4, 120, 16), material(0.18))
	knot.position.set(2.2, 1.6, -1)
	const gem = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 0), material(0.3))
	gem.position.set(-2.4, -2.4, 0)

	const points = Float32Array.from({ length: 900 }, () => (Math.random() - 0.5) * 16)
	const geometry = new THREE.BufferGeometry()
	geometry.setAttribute("position", new THREE.BufferAttribute(points, 3))
	const stars = new THREE.Points(
		geometry,
		new THREE.PointsMaterial({ color: 0xffffff, size: 0.04, transparent: true, opacity: 0.7 })
	)
	scene.add(knot, gem, stars)

	const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
	const mouse = { x: 0, y: 0 }
	const move = (e) => {
		mouse.x = e.clientX / window.innerWidth - 0.5
		mouse.y = e.clientY / window.innerHeight - 0.5
	}

	const resize = new ResizeObserver(() => {
		const { clientWidth: w, clientHeight: h } = el
		if (!w || !h) return
		renderer.setSize(w, h)
		camera.aspect = w / h
		camera.updateProjectionMatrix()
		renderer.render(scene, camera)
	})
	resize.observe(el)

	if (!still) {
		window.addEventListener("pointermove", move)
		renderer.setAnimationLoop((time) => {
			if (!el.offsetParent) return // page is hidden
			const t = time / 1000
			knot.rotation.set(t * 0.2, t * 0.3, 0)
			gem.rotation.set(t * 0.4, t * 0.25, 0)
			gem.position.y = -2.4 + Math.sin(t) * 0.3
			stars.rotation.y = t * 0.03
			camera.position.x += (mouse.x * 2 - camera.position.x) * 0.04
			camera.position.y += (-mouse.y * 2 - camera.position.y) * 0.04
			camera.lookAt(0, 0, 0)
			renderer.render(scene, camera)
		})
	}

	cleanup = () => {
		renderer.setAnimationLoop(null)
		window.removeEventListener("pointermove", move)
		resize.disconnect()
		scene.traverse((o) => {
			o.geometry?.dispose()
			o.material?.dispose()
		})
		renderer.dispose()
		renderer.domElement.remove()
	}
})

onBeforeUnmount(() => cleanup())
</script>

<style scoped>
.three-scene { position: absolute; inset: 0; z-index: 0; pointer-events: none; overflow: hidden; }
</style>
