<template>
	<aside class="ph-sidebar">
		<div class="text-xl font-bold mb-8 px-3">PeopleHub</div>
		<motion.div v-for="(item, i) in items" :key="item.to"
			:initial="{ opacity: 0, x: -24 }" :animate="{ opacity: 1, x: 0 }"
			:transition="{ delay: i * 0.07 }" :whileHover="{ x: 6 }">
			<router-link :to="item.to" class="flex items-center gap-3 rounded-lg p-3 mb-1"
				:class="$route.path === item.to && 'bg-white text-gray-900'">
				<FeatherIcon :name="item.icon" class="h-5 w-5" />{{ item.title }}
			</router-link>
		</motion.div>
		<div class="mt-6 mb-2 px-3 text-xs uppercase opacity-70">HR modules (Desk)</div>
		<a v-for="m in modules" :key="m[1]" :href="'/desk/' + m[1]"
			class="block rounded-lg px-3 py-2 hover:bg-white hover:text-gray-900">{{ m[0] }}</a>
	</aside>
</template>

<script setup>
import { motion } from "motion-v"
import { FeatherIcon } from "frappe-ui"

const modules = [
	["Employees", "employee"], ["Attendance", "attendance"],
	["Shifts", "shift-assignment"], ["Leaves", "leave-application"],
	["Expense Claims", "expense-claim"], ["Advances", "employee-advance"],
	["Payroll", "payroll-entry"], ["Salary Slips", "salary-slip"],
	["Accounting", "journal-entry"],
]

const items = [
	{ title: "Home", icon: "home", to: "/home" },
	{ title: "Attendance", icon: "user-check", to: "/dashboard/attendance" },
	{ title: "Leaves", icon: "calendar", to: "/dashboard/leaves" },
	{ title: "Expenses", icon: "credit-card", to: "/dashboard/expense-claims" },
	{ title: "Salary", icon: "briefcase", to: "/dashboard/salary-slips" },
]
</script>

<style>
.ph-sidebar { display: none; }
@media (min-width: 1024px) {
	.ph-sidebar {
		display: block; position: fixed; overflow-y: auto; inset: 0 auto 0 0; width: 15rem; padding: 1.5rem 1rem;
		color: white; background: linear-gradient(160deg, #4f46c8, #8b7cf0);
	}
}
</style>
