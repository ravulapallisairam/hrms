
<template>
	<BaseLayout>
		<template #body>
			<div class="home-page">
				<div class="welcome-card">
					<div>
						<p class="welcome-label">PEOPLEHUB WORKSPACE</p>
						<h1>Welcome back!</h1>
						<p class="welcome-description">
							Your work life, all in one place.
						</p>
					</div>
					<div class="welcome-icon">HR</div>
				</div>

				<div class="section-heading">
					<h2>My Attendance</h2>
					<p>Manage your daily attendance</p>
				</div>

				<div class="panel-card">
					<CheckInPanel />
				</div>

				<div class="section-heading">
					<h2>Quick Actions</h2>
					<p>Everything you need, just one tap away.</p>
				</div>

				<div class="quick-links-card">
					<QuickLinks
						:items="quickLinks"
						:title="__('Quick Links')"
					/>
				</div>

				<div class="section-heading">
					<h2>My Requests</h2>
					<p>Keep track of your work requests.</p>
				</div>

				<div class="panel-card">
					<RequestPanel />
				</div>

				<div class="home-footer">
					<span>PeopleHub</span>
					<p>Smart work. Better people experience.</p>
				</div>
			</div>
		</template>
	</BaseLayout>
</template>

<script setup>
import { inject, markRaw } from "vue"

import CheckInPanel from "@/components/CheckInPanel.vue"
import QuickLinks from "@/components/QuickLinks.vue"
import BaseLayout from "@/components/BaseLayout.vue"
import RequestPanel from "@/components/RequestPanel.vue"
import AttendanceIcon from "@/components/icons/AttendanceIcon.vue"
import ShiftIcon from "@/components/icons/ShiftIcon.vue"
import LeaveIcon from "@/components/icons/LeaveIcon.vue"
import ExpenseIcon from "@/components/icons/ExpenseIcon.vue"
import EmployeeAdvanceIcon from "@/components/icons/EmployeeAdvanceIcon.vue"
import SalaryIcon from "@/components/icons/SalaryIcon.vue"

const __ = inject("$translate")

const quickLinks = [
	{
		icon: markRaw(AttendanceIcon),
		title: __("Request Attendance"),
		route: "AttendanceRequestFormView",
	},
	{
		icon: markRaw(ShiftIcon),
		title: __("Request a Shift"),
		route: "ShiftRequestFormView",
	},
	{
		icon: markRaw(LeaveIcon),
		title: __("Request Leave"),
		route: "LeaveApplicationFormView",
	},
	{
		icon: markRaw(LeaveIcon),
		title: __("Request Compensatory Leave"),
		route: "CompensatoryLeaveRequestFormView",
	},
	{
		icon: markRaw(ExpenseIcon),
		title: __("Claim an Expense"),
		route: "ExpenseClaimFormView",
	},
	{
		icon: markRaw(EmployeeAdvanceIcon),
		title: __("Request an Advance"),
		route: "EmployeeAdvanceFormView",
	},
	{
		icon: markRaw(SalaryIcon),
		title: __("View Salary Slips"),
		route: "SalarySlipsDashboard",
	},
]
</script>

<style scoped>
.home-page {
	min-height: 100%;
	padding: 20px 16px 32px;
	background: #f7f7fc;
}

.welcome-card {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 16px;
	padding: 25px 22px;
	border-radius: 22px;
	background: linear-gradient(125deg, #635bff, #9385ff, #b6a5ff);
	color: white;
	box-shadow: 0 10px 30px rgba(99, 91, 255, 0.18);
}

.welcome-label {
	margin-bottom: 10px;
	font-size: 10px;
	font-weight: 700;
	letter-spacing: 2px;
	opacity: 0.85;
}

.welcome-card h1 {
	margin: 0;
	font-size: 25px;
	font-weight: 750;
}

.welcome-description {
	margin-top: 8px;
	font-size: 13px;
	opacity: 0.9;
}

.welcome-icon {
	display: flex;
	width: 58px;
	height: 58px;
	flex-shrink: 0;
	align-items: center;
	justify-content: center;
	border: 1px solid rgba(255, 255, 255, 0.4);
	border-radius: 18px;
	background: rgba(255, 255, 255, 0.2);
	font-size: 22px;
	font-weight: 800;
}

.section-heading {
	margin: 27px 3px 13px;
}

.section-heading h2 {
	margin: 0;
	color: #20243a;
	font-size: 17px;
	font-weight: 750;
}

.section-heading p {
	margin-top: 5px;
	color: #85869b;
	font-size: 12px;
}

.panel-card,
.quick-links-card {
	padding: 12px;
	border: 1px solid #eeedfa;
	border-radius: 18px;
	background: #ffffff;
	box-shadow: 0 5px 18px rgba(35, 35, 80, 0.04);
}

.home-footer {
	padding: 30px 10px 10px;
	text-align: center;
}

.home-footer span {
	color: #635bff;
	font-size: 14px;
	font-weight: 750;
}

.home-footer p {
	margin-top: 5px;
	color: #9999aa;
	font-size: 11px;
}

@media (min-width: 640px) {
	.home-page {
		padding: 28px 24px 40px;
	}
}
</style>
