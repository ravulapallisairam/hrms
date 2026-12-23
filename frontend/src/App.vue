<template>
	<DesktopSidebar v-if="signedIn" />
	<ion-app :class="{ 'ph-shell': signedIn }">
		<ion-router-outlet id="main-content" />
		<Toasts />
	</ion-app>
</template>

<script setup>
import { computed, onMounted } from "vue"
import { useRoute } from "vue-router"
import { IonApp, IonRouterOutlet } from "@ionic/vue"
import { Toasts } from "frappe-ui"
import DesktopSidebar from "@/components/DesktopSidebar.vue"
import { showNotification } from "@/utils/pushNotifications"

const route = useRoute()
const publicPages = ["/login", "/forgot-password", "/invalid-employee"]
const signedIn = computed(() => route.path !== "/" && !publicPages.includes(route.path))

onMounted(() => {
	window?.frappePushNotification?.onMessage((payload) => {
		showNotification(payload)
	})
})
</script>

<style>
@media (min-width: 640px) and (max-width: 1023px) {
	ion-app.ph-shell { max-width: 24rem; margin: 0 auto; }
}
@media (min-width: 1024px) {
	ion-app.ph-shell { left: 15rem; }
	ion-app.ph-shell .sm\:w-96 { width: 100% !important; }
	ion-app.ph-shell ion-tab-bar { display: none !important; }
}
</style>

<style>
@media (min-width: 1024px) {
	ion-app.ph-shell .w-screen,
	ion-app.ph-shell .sm\:w-96 {
		width: 100% !important;
		max-width: 60rem;
		margin-inline: auto;
	}
	.ph-sidebar { scrollbar-width: none; }
}
</style>
