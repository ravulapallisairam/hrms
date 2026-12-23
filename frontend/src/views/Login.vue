
<template>
	<ion-page>
		<ion-content :fullscreen="true" class="login-content">
			<div v-if="resetPassword.showDialog" class="reset-screen">
				<header class="reset-header">
					<strong>AI-Powered HRMS</strong>
					<button type="button" @click="resetPassword.showDialog = false">
						{{ __("Back to Login") }}
					</button>
				</header>

				<div class="reset-message">
					<h2>{{ __("Reset Password") }}</h2>
					<p>{{ __("Your password has expired. Please reset your password to continue") }}</p>
					<a :href="resetPassword.link" target="_blank">
						{{ __("Go to Reset Password page") }}
					</a>
				</div>
			</div>

			<div v-else class="login-wrapper">
				<div class="brand-panel">
					<div class="brand-content">
						<div class="brand-icon">HR</div>
						<p class="brand-tag">PEOPLE FIRST. ALWAYS.</p>
						<h1>Smarter HR.<br />Better Work.</h1>
						<p class="brand-description">
							Manage your work life, attendance, leave and payroll
							all in one place.
						</p>
						<div class="brand-decoration"></div>
					</div>
					<div class="brand-footer">
						AI-Powered Human Resource Management
					</div>
				</div>

				<div class="form-panel">
					<div class="login-card">
						<div class="mobile-brand">
							<div class="brand-icon">HR</div>
							<span>AI-Powered HRMS</span>
						</div>

						<div class="welcome-text">
							<span class="welcome-label">WELCOME BACK</span>
							<h2>{{ __("Login to Frappe HR") }}</h2>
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

							<div class="forgot-row">
								<router-link
									:to="{ name: 'ForgotPassword', query: email ? { email } : {} }"
								>
									{{ __("Forgot Password?") }}
								</router-link>
							</div>

							<ErrorMessage :message="errorMessage" />

							<Button
								:loading="session.login.loading"
								variant="solid"
								class="login-button"
							>
								{{ __("Login") }}
							</Button>
						</form>

						<template v-if="authProviders.data?.length">
							<div
								v-if="!user_pass_login_disabled.data"
								class="divider-text"
							>
								<span>{{ __("or") }}</span>
							</div>

							<div class="oauth-list">
								<a
									v-for="provider in authProviders.data"
									:key="provider.name"
									:href="provider.auth_url"
									class="oauth-button"
								>
									<img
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

						<p class="login-footer">
							Secure access to your workplace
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
import { IonPage, IonContent } from "@ionic/vue"
import { inject, reactive, ref } from "vue"
import {
	Input,
	Button,
	ErrorMessage,
	Dialog,
	createResource,
} from "frappe-ui"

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
	errorMessage.value = ""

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
</script>

<style scoped>
.login-content {
	--background: #f5f7ff;
}

.login-wrapper {
	display: flex;
	min-height: 100%;
	width: 100%;
	background: #f5f7ff;
}

.brand-panel {
	position: relative;
	display: none;
	flex: 1;
	min-height: 100vh;
	padding: 64px;
	overflow: hidden;
	background: linear-gradient(145deg, #5145cd, #8275f5 65%, #a8a2ff);
	color: white;
}

.brand-content {
	position: relative;
	z-index: 1;
	max-width: 520px;
	margin: auto;
}

.brand-icon {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 54px;
	height: 54px;
	border-radius: 16px;
	background: white;
	color: #635bdb;
	font-size: 20px;
	font-weight: 800;
}

.brand-tag,
.welcome-label {
	display: block;
	margin-top: 38px;
	font-size: 11px;
	font-weight: 800;
	letter-spacing: 2px;
}

.brand-panel h1 {
	margin-top: 18px;
	font-size: clamp(38px, 5vw, 62px);
	line-height: 1.12;
	font-weight: 800;
}

.brand-description {
	margin-top: 22px;
	max-width: 390px;
	color: #eeedff;
	font-size: 16px;
	line-height: 1.8;
}

.brand-decoration {
	width: 230px;
	height: 230px;
	margin-top: 65px;
	border: 1px solid rgba(255,255,255,.3);
	border-radius: 50%;
	box-shadow: 0 0 0 35px rgba(255,255,255,.06),
		0 0 0 70px rgba(255,255,255,.04);
}

.brand-footer {
	position: absolute;
	bottom: 32px;
	left: 64px;
	font-size: 12px;
	color: #eeedff;
}

.form-panel {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 100%;
	min-height: 100vh;
	padding: 32px 22px;
}

.login-card {
	width: 100%;
	max-width: 420px;
	padding: 38px;
	border: 1px solid #e9e9f5;
	border-radius: 22px;
	background: white;
	box-shadow: 0 18px 60px rgba(53, 48, 115, .08);
}

.mobile-brand {
	display: flex;
	align-items: center;
	gap: 12px;
	margin-bottom: 34px;
	font-weight: 800;
	color: #302b63;
}

.mobile-brand .brand-icon {
	width: 42px;
	height: 42px;
	border-radius: 12px;
	background: linear-gradient(135deg, #6255df, #9387ff);
	color: white;
	font-size: 16px;
}

.welcome-label {
	margin-top: 0;
	color: #7669df;
}

.welcome-text h2 {
	margin-top: 12px;
	color: #20213a;
	font-size: 28px;
	font-weight: 800;
}

.welcome-text p {
	margin-top: 8px;
	color: #85869b;
	font-size: 14px;
}

.login-form {
	display: flex;
	flex-direction: column;
	gap: 18px;
	margin-top: 30px;
}

.forgot-row {
	display: flex;
	justify-content: flex-end;
	margin-top: -6px;
}

.forgot-row a {
	color: #685bd8;
	font-size: 13px;
	font-weight: 600;
	text-decoration: none;
}

.login-button {
	width: 100%;
	min-height: 46px;
	margin-top: 6px;
	border-radius: 10px;
	--background: linear-gradient(110deg, #6255df, #8979f5);
	--background-hover: #5145cd;
	--box-shadow: 0 7px 18px rgba(98, 85, 223, .2);
	font-weight: 700;
}

.divider-text {
	display: flex;
	align-items: center;
	gap: 14px;
	margin: 25px 0;
	color: #9999aa;
	font-size: 12px;
}

.divider-text::before,
.divider-text::after {
	content: "";
	flex: 1;
	height: 1px;
	background: #ececf3;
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
	min-height: 44px;
	border: 1px solid #e9e9f1;
	border-radius: 10px;
	color: #45455b;
	text-decoration: none;
	font-size: 13px;
}

.oauth-button img {
	width: 18px;
	height: 18px;
}

.oauth-button:hover {
	background: #f8f7ff;
}

.no-login {
	padding: 25px 0;
	text-align: center;
	color: #777;
}

.login-footer {
	margin-top: 32px;
	text-align: center;
	color: #a1a1b2;
	font-size: 11px;
}

.reset-screen {
	display: flex;
	min-height: 100vh;
	flex-direction: column;
	background: white;
}

.reset-header {
	display: flex;
	justify-content: space-between;
	padding: 24px;
	color: #302b63;
}

.reset-header button {
	color: #6355d8;
}

.reset-message {
	display: flex;
	flex: 1;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	padding: 32px;
	text-align: center;
}

.reset-message h2 {
	font-size: 26px;
	font-weight: 800;
	color: #25243c;
}

.reset-message p {
	margin: 16px 0;
	color: #777;
}

.reset-message a {
	padding: 12px 20px;
	border-radius: 10px;
	background: #6355df;
	color: white;
	text-decoration: none;
}

@media (min-width: 768px) {
	.brand-panel {
		display: flex;
		flex-direction: column;
	}

	.form-panel {
		width: 48%;
		padding: 40px;
	}
}

@media (max-width: 480px) {
	.login-card {
		padding: 26px 20px;
		border-radius: 16px;
	}

	.form-panel {
		padding: 20px 14px;
	}

	.welcome-text h2 {
		font-size: 24px;
	}
}
</style>
