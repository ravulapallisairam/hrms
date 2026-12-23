<template>
	<ion-page>
		<ion-content :fullscreen="true">
			<div ref="root" class="fp">
				<div class="fp-art">
					<ThreeScene v-if="wide" />
					<h1>PeopleHub</h1>
				</div>
				<div class="fp-side">
					<form class="fp-form" @submit.prevent="sendPasswordReset">
						<button type="button" class="fp-back" @click="goBack">{{ __("Back to Login") }}</button>
						<h2>{{ __("Reset Password") }}</h2>
						<p>{{ __("Enter your email address and we'll send you a link to reset your password.") }}</p>
						<Input :label="__('Email') + ' *'" type="email" placeholder="johndoe@mail.com"
							v-model="email" autocomplete="username" required />
						<ErrorMessage :message="errorMessage" />
						<Button type="submit" variant="solid" class="w-full py-5"
							:loading="forgotPasswordResource.loading">
							{{ __("Send Reset Link") }}
						</Button>
					</form>
				</div>
			</div>
		</ion-content>
	</ion-page>
</template>

<script setup>
import { IonPage, IonContent } from "@ionic/vue"
import { useRoute, useRouter } from "vue-router"
import { toast, createResource, Input, ErrorMessage, Button } from "frappe-ui"

import { defineAsyncComponent, inject, onMounted, ref } from "vue"
import { enter } from "@/utils/entrance"

const __ = inject("$translate")
const route = useRoute()
const router = useRouter()

const email = ref(Array.isArray(route.query.email) ? route.query.email[0] : route.query.email || "")
const errorMessage = ref("")

const forgotPasswordResource = createResource({
	url: "frappe.core.doctype.user.user.reset_password",
	method: "POST",
	onSuccess() {
		toast({
			title: __("Success"),
			text: __("Password reset link has been sent to your email."),
			icon: "check-circle",
			position: "bottom-center",
			iconClasses: "text-green-500",
		})
		errorMessage.value = ""
		router.replace({ name: "Login" })
	},
	onError(error) {
		errorMessage.value = error.messages?.[0] || __("Failed to send reset link")
	},
})

function isValidEmail(value) {
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

function goBack() {
	if (window.history.state?.back) {
		router.back()
		return
	}

	router.replace({ name: "Login" })
}

function sendPasswordReset() {
	const emailValue = (email.value || "").trim()

	if (!emailValue) {
		errorMessage.value = __("Please enter your email address")
		return
	}

	if (!isValidEmail(emailValue)) {
		errorMessage.value = __("Please enter a valid email address")
		return
	}

	errorMessage.value = ""
	forgotPasswordResource.submit({ user: emailValue })
}

const ThreeScene = defineAsyncComponent(() => import("@/components/ThreeScene.vue"))
const wide = window.matchMedia("(min-width: 769px)").matches
const root = ref(null)
onMounted(() => enter(root.value, ".fp-form > *"))
</script>

<style scoped>
.fp { display: flex; min-height: 100%; background: white; }
.fp-art { position: relative; display: none; width: 48%; padding: 48px; color: white;
	background: linear-gradient(145deg, #5146c8, #a18df5); }
.fp-art h1 { position: relative; font-size: 28px; font-weight: 700; }
.fp-side { display: flex; flex: 1; align-items: center; justify-content: center; padding: 32px; }
.fp-form { display: flex; flex-direction: column; gap: 18px; width: 100%; max-width: 410px; }
.fp-form h2 { font-size: 30px; font-weight: 700; color: #20213a; }
.fp-form p { color: #85859a; font-size: 14px; }
.fp-back { align-self: flex-start; color: #6758d8; font-weight: 600; }
@media (min-width: 769px) { .fp-art { display: block; } }
</style>
