
<template>
	<ion-page>
		<ion-content :fullscreen="true" class="login-content">
			<div v-if="resetPassword.showDialog" class="reset-screen">
				<header class="reset-header">
					<div class="brand">
						<div class="brand-icon">HR</div>
						<span>PeopleHub</span>
					</div>
					<button class="back-button" @click="resetPassword.showDialog = false">
						{{ __("Back to Login") }}
					</button>
				</header>

				<div class="reset-content">
					<h1>{{ __("Reset Password") }}</h1>
					<p>{{ __("Your password has expired. Please reset your password to continue") }}</p>
					<a :href="resetPassword.link" target="_blank" class="login-button">
						{{ __("Go to Reset Password page") }}
					</a>
				</div>
			</div>

			<div v-else ref="root" class="login-wrapper">
				<div class="welcome-panel">
<ThreeScene v-if="wide" />
					<div class="welcome-brand logo-row">
	<div class="logo-card"><img :src="techLogo" alt="BCBuzz Technologies" /></div>
	<div class="logo-card late"><img :src="cubeLogo" alt="BCBuzz" /></div>
</div>

					<div class="welcome-content">
						<div class="welcome-tag">PEOPLE MANAGEMENT PLATFORM</div>
						<h1>Welcome to a<br />better workplace.</h1>
						<p>
							Manage your work life in one place.
							Stay connected with your team, attendance,
							leave and payroll.
						</p>
					</div>

					<div class="welcome-footer">
						<span>Smart work. Better people experience.</span>
					</div>
				</div>

				<div class="form-panel">
					<div class="mobile-brand">
	<div class="logo-card"><img :src="techLogo" alt="BCBuzz Technologies" /></div>
</div>

					<div class="login-card">
						<div class="form-heading">
							<div class="welcome-tag">WELCOME BACK</div>
							<h2>{{ __("Login to PeopleHub") }}</h2>
							<p>Enter your details to access your account.</p>
						</div>

						<form
							v-if="!user_pass_login_disabled.data"
							class="login-form"
							@submit.prevent="submit"
						>
							<Input
								:label="__('Email')"
								:placeholder="__('johndoe@mail.com')"
								v-model="email"
								type="text"
								autocomplete="username"
							/>

							<Input
								:label="__('Password')"
								type="password"
								placeholder="Enter your password"
								v-model="password"
								autocomplete="current-password"
							/>

							<ErrorMessage :message="errorMessage" />

							<div class="forgot-row">
								<router-link
									:to="{ name: 'ForgotPassword', query: email ? { email } : {} }"
								>
									{{ __("Forgot Password?") }}
								</router-link>
							</div>

							<Button
								:loading="session.login.loading"
								variant="solid"
								class="login-button"
							>
								{{ __("Login") }}
							</Button>
						</form>

						<template v-if="authProviders.data?.length">
							<div v-if="!user_pass_login_disabled.data" class="divider">
								<span>{{ __("or continue with") }}</span>
							</div>

							<div class="oauth-list">
								<a
									v-for="provider in authProviders.data"
									:key="provider.name"
									class="oauth-button"
									:href="provider.auth_url"
								>
									<img
										class="h-4 w-4"
										:src="provider.icon"
										:alt="provider.provider_name"
									/>
									<span>Login with {{ provider.provider_name }}</span>
								</a>
							</div>
						</template>

						<div
							v-else-if="user_pass_login_disabled.data"
							class="no-login"
						>
							{{ __("No login methods are available. Please contact your administrator.") }}
						</div>

						<p class="security-note">
							Secure access to your HR workspace
						</p>
					</div>
				</div>
			</div>

			<Dialog v-model="otp.showDialog">
				<template #body-title>
					<h2 class="text-lg font-bold">{{ __("OTP Verification") }}</h2>
				</template>

				<template #body-content>
					<p class="mb-4" v-if="otp.verification.prompt">
						{{ otp.verification.prompt }}
					</p>

					<form class="flex flex-col space-y-4" @submit.prevent="submit">
						<Input
							:label="__('OTP Code')"
							type="text"
							placeholder="000000"
							v-model="otp.code"
							autocomplete="one-time-code"
						/>

						<ErrorMessage :message="errorMessage" />

						<Button
							:loading="session.otp.loading"
							variant="solid"
							class="login-button"
						>
							{{ __("Verify") }}
						</Button>
					</form>
				</template>
			</Dialog>
		</ion-content>
	</ion-page>
</template>

<script setup>
import techLogo from "@/assets/bcbuzz-tech.png"
import cubeLogo from "@/assets/bcbuzz.png"
import { IonPage, IonContent } from "@ionic/vue"
import { defineAsyncComponent, inject, onMounted, reactive, ref, watch } from "vue"
import { enter } from "@/utils/entrance"
import { Input, Button, ErrorMessage, Dialog, createResource } from "frappe-ui"

const email = ref(null)
const password = ref(null)
const errorMessage = ref("")

const resetPassword = reactive({
	showDialog: false,
	link: "",
})

const otp = reactive({
	showDialog: false,
	tmp_id: "",
	code: "",
	verification: {},
})

const session = inject("$session")
const __ = inject("$translate")

async function submit() {
	try {
		let response

		if (otp.showDialog) {
			response = await session.otp(otp.tmp_id, otp.code)
		} else {
			response = await session.login(email.value, password.value)
		}

		if (response.message === "Password Reset") {
			resetPassword.showDialog = true
			resetPassword.link = response.redirect_to
		} else {
			resetPassword.showDialog = false
			resetPassword.link = ""
		}

		if (response.verification) {
			if (response.verification.setup) {
				otp.showDialog = true
				otp.tmp_id = response.tmp_id
				otp.verification = response.verification
			} else {
				window.open(
					"/login?redirect-to=" +
						encodeURIComponent(window.location.pathname),
					"_blank"
				)
			}
		}
	} catch (error) {
		errorMessage.value = error.messages.join("\n")
	}
}

const user_pass_login_disabled = createResource({
	url: "hrms.api.system_settings.get_user_pass_login_disabled",
	method: "GET",
	initialData: 1,
	auto: true,
})

const authProviders = createResource({
	url: "hrms.api.oauth.oauth_providers",
	auto: true,
})

const ThreeScene = defineAsyncComponent(() => import("@/components/ThreeScene.vue"))
const wide = window.matchMedia("(min-width: 769px)").matches
const root = ref(null)

onMounted(() => enter(root.value, ".welcome-content > *, .form-heading > *"))
watch(
	() => user_pass_login_disabled.data,
	(disabled) => !disabled && enter(root.value, ".login-form > *"),
	{ flush: "post" }
)
</script>

<style scoped>
.login-content {
	--background: #f7f7fc;
}

.login-wrapper {
	display: flex;
	min-height: 100vh;
	width: 100%;
	background: #f7f7fc;
}

.welcome-panel {
	position: relative;
	display: flex;
	flex-direction: column;
	justify-content: space-between;
	width: 48%;
	min-height: 100vh;
	padding: 48px;
	overflow: hidden;
	color: white;
	background: linear-gradient(145deg, #5146c8 0%, #7568e9 55%, #a18df5 100%);
}

.welcome-panel::before,
.welcome-panel::after {
	content: "";
	position: absolute;
	border-radius: 50%;
	background: rgba(255, 255, 255, 0.08);
	pointer-events: none;
}

.welcome-panel::before {
	width: 420px;
	height: 420px;
	right: -170px;
	top: 100px;
}

.welcome-panel::after {
	width: 300px;
	height: 300px;
	left: -140px;
	bottom: 30px;
}

.welcome-brand,
.brand,
.mobile-brand {
	display: flex;
	align-items: center;
	gap: 12px;
	font-size: 21px;
	font-weight: 700;
}

.brand-icon {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 42px;
	height: 42px;
	border-radius: 13px;
	background: white;
	color: #6558d8;
	font-size: 17px;
	font-weight: 800;
	box-shadow: 0 5px 15px rgba(0, 0, 0, 0.12);
}

.welcome-content {
	position: relative;
	z-index: 1;
	max-width: 480px;
	margin: auto 0;
}

.welcome-tag {
	margin-bottom: 18px;
	color: #a69df9;
	font-size: 11px;
	font-weight: 800;
	letter-spacing: 2px;
}

.welcome-content .welcome-tag {
	color: #ddd8ff;
}

.welcome-content h1 {
	margin: 0 0 22px;
	color: white;
	font-size: clamp(36px, 4vw, 58px);
	font-weight: 750;
	line-height: 1.13;
	letter-spacing: -1.8px;
}

.welcome-content p {
	max-width: 410px;
	color: rgba(255, 255, 255, 0.82);
	font-size: 16px;
	line-height: 1.8;
}

.welcome-footer {
	position: relative;
	z-index: 1;
	color: rgba(255, 255, 255, 0.7);
	font-size: 13px;
}

.form-panel {
	display: flex;
	align-items: center;
	justify-content: center;
	flex: 1;
	padding: 40px;
	background:
		radial-gradient(circle at 80% 15%, #eeebff 0, transparent 32%),
		#ffffff;
}

.login-card {
	width: 100%;
	max-width: 410px;
}

.form-heading {
	margin-bottom: 34px;
}

.form-heading .welcome-tag {
	margin-bottom: 12px;
}

.form-heading h2 {
	margin: 0 0 10px;
	color: #20213a;
	font-size: 32px;
	font-weight: 750;
	letter-spacing: -1px;
}

.form-heading p {
	color: #85859a;
	font-size: 14px;
}

.login-form {
	display: flex;
	flex-direction: column;
	gap: 19px;
}

.forgot-row {
	display: flex;
	justify-content: flex-end;
	margin-top: -8px;
}

.forgot-row a,
.back-button {
	color: #6758d8;
	font-size: 13px;
	font-weight: 600;
	text-decoration: none;
}

.forgot-row a:hover,
.back-button:hover {
	text-decoration: underline;
}

.login-button {
	width: 100%;
	min-height: 46px;
	border: none;
	border-radius: 11px;
	background: linear-gradient(110deg, #6255d9, #8976ef);
	color: white;
	font-size: 15px;
	font-weight: 700;
	box-shadow: 0 7px 18px rgba(101, 85, 217, 0.2);
	transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.login-button:hover {
	transform: translateY(-2px);
	box-shadow: 0 10px 22px rgba(101, 85, 217, 0.28);
}

.divider {
	display: flex;
	align-items: center;
	gap: 14px;
	margin: 25px 0;
	color: #9999aa;
	font-size: 12px;
}

.divider::before,
.divider::after {
	content: "";
	height: 1px;
	flex: 1;
	background: #e9e8f0;
}

.oauth-list {
	display: flex;
	flex-direction: column;
	gap: 12px;
}

.oauth-button {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 10px;
	min-height: 43px;
	border: 1px solid #e8e7f0;
	border-radius: 10px;
	background: white;
	color: #414157;
	font-size: 13px;
	text-decoration: none;
	transition: background 0.2s ease;
}

.oauth-button:hover {
	background: #f7f6ff;
}

.security-note {
	margin-top: 36px;
	color: #aaa9b8;
	font-size: 12px;
	text-align: center;
}

.mobile-brand {
	display: none;
	color: #5146c8;
}

.reset-screen {
	display: flex;
	flex-direction: column;
	min-height: 100vh;
	background: white;
}

.reset-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 24px 6%;
}

.reset-header .brand {
	color: #5146c8;
}

.reset-content {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	flex: 1;
	padding: 30px;
	text-align: center;
}

.reset-content h1 {
	margin-bottom: 14px;
	color: #20213a;
	font-size: 30px;
	font-weight: 700;
}

.reset-content p {
	max-width: 480px;
	margin-bottom: 25px;
	color: #85859a;
	line-height: 1.7;
}

.reset-content .login-button {
	display: flex;
	align-items: center;
	justify-content: center;
	max-width: 280px;
	padding: 0 20px;
	text-decoration: none;
}

@media (max-width: 768px) {
	.login-wrapper {
		flex-direction: column;
		justify-content: center;
		padding: 35px 22px;
	}

	.welcome-panel {
		display: none;
	}

	.form-panel {
		padding: 15px 0;
		background: transparent;
	}

	.mobile-brand {
		display: flex;
		justify-content: center;
		margin-bottom: 42px;
	}

	.login-card {
		max-width: 440px;
		padding: 0 8px;
	}

	.form-heading h2 {
		font-size: 28px;
	}
}

@media (prefers-reduced-motion: reduce) {
	.login-button,
	.oauth-button {
		transition: none;
	}
}

.welcome-brand { position: relative; z-index: 1; }
.login-button { transition: translate 0.25s cubic-bezier(0.3, 1.8, 0.5, 1), scale 0.15s, box-shadow 0.2s; }
.login-button:hover { translate: 0 -2px; }
.login-button:active { scale: 0.97; }
</style>

<style scoped>
.logo-row { gap: 16px; }
.logo-card { padding: 10px 14px; background: white; border-radius: 18px;
	box-shadow: 0 16px 35px rgba(20, 10, 80, 0.3); animation: float 5s ease-in-out infinite; }
.logo-card img { display: block; height: 76px; width: auto; object-fit: contain; }
.late { animation-delay: -2.5s; }
.login-card { padding: 36px; border-radius: 24px; background: rgba(255, 255, 255, 0.75);
	backdrop-filter: blur(14px); box-shadow: 0 24px 60px rgba(81, 70, 200, 0.16); }
@keyframes float { 50% { transform: translateY(-9px); } }
@media (max-width: 768px) { .login-card { padding: 24px 18px; } }
@media (prefers-reduced-motion: reduce) { .logo-card { animation: none; } }
</style>
