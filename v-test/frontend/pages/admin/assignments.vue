<script setup>
definePageMeta({ layout: 'dashboard' })
import { ref, onMounted } from 'vue'

const { $api } = useNuxtApp()

const periods = ref([])
const evaluators = ref([])
const evaluatees = ref([])
const assignments = ref([])
const loading = ref(false)
const errorMsg = ref('')
const successMsg = ref('')

const form = ref({
  period_id: null,
  evaluator_id: null,
  evaluatee_id: null
})

async function loadPeriods() {
  try {
    const { data } = await $api.get('/api/periods/active')
    periods.value = data || []
  } catch (e) {
    errorMsg.value = e.response?.data?.message || e.message
  }
}

async function loadUsers() {
  try {
    const { data } = await $api.get('/api/users')
    const users = data.items || []
    evaluators.value = users.filter(u => u.role === 'evaluator')
    evaluatees.value = users.filter(u => u.role === 'evaluatee')
  } catch (e) {
    errorMsg.value = e.response?.data?.message || e.message
  }
}

async function loadAssignments() {
  if (!form.value.period_id) {
    assignments.value = []
    return
  }
  try {
    const { data } = await $api.get('/api/assignments', {
      params: { period_id: form.value.period_id }
    })
    assignments.value = data.data || []
  } catch (e) {
    errorMsg.value = e.response?.data?.message || e.message
  }
}

async function submit() {
  if (!form.value.period_id || !form.value.evaluator_id || !form.value.evaluatee_id) {
    errorMsg.value = 'กรุณากรอกข้อมูลให้ครบ'
    return
  }

  loading.value = true
  errorMsg.value = ''
  try {
    await $api.post('/api/assignments', {
      period_id: form.value.period_id,
      evaluator_id: form.value.evaluator_id,
      evaluatee_id: form.value.evaluatee_id
    })
    successMsg.value = 'สร้าง Assignment สำเร็จ'
    form.value.evaluator_id = null
    form.value.evaluatee_id = null
    await loadAssignments()
  } catch (e) {
    errorMsg.value = e.response?.data?.message || e.message
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadPeriods()
  loadUsers()
})
</script>

<template>
  <div class="p-4">
    <h1 class="text-xl font-bold mb-4">จัดการ Assignments</h1>

    <v-alert v-if="errorMsg" type="error" class="mb-4">{{ errorMsg }}</v-alert>
    <v-alert v-if="successMsg" type="success" class="mb-4">{{ successMsg }}</v-alert>

    <v-card class="mb-4">
      <v-card-title>สร้าง Assignment</v-card-title>
      <v-card-text>
        <v-select
          v-model="form.period_id"
          :items="periods"
          item-title="name_th"
          item-value="id"
          label="Period"
          @update:model-value="loadAssignments()"
        />
        <v-select
          v-model="form.evaluator_id"
          :items="evaluators"
          item-title="name_th"
          item-value="id"
          label="Evaluator"
          class="mt-3"
        />
        <v-select
          v-model="form.evaluatee_id"
          :items="evaluatees"
          item-title="name_th"
          item-value="id"
          label="Evaluatee"
          class="mt-3"
        />
        <v-btn
          color="primary"
          @click="submit"
          :loading="loading"
          :disabled="!form.period_id || !form.evaluator_id || !form.evaluatee_id"
          class="mt-3"
        >
          สร้าง
        </v-btn>
      </v-card-text>
    </v-card>

    <v-card>
      <v-card-title>รายการ Assignments</v-card-title>
      <v-card-text>
        <v-select
          v-model="form.period_id"
          :items="periods"
          item-title="name_th"
          item-value="id"
          label="Period"
          @update:model-value="loadAssignments()"
          class="mb-4"
        />
        <v-table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Evaluator</th>
              <th>Evaluatee</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="a in assignments" :key="a.id">
              <td>{{ a.id }}</td>
              <td>{{ evaluators.find(e => e.id === a.evaluator_id)?.name_th || a.evaluator_id }}</td>
              <td>{{ evaluatees.find(e => e.id === a.evaluatee_id)?.name_th || a.evaluatee_id }}</td>
            </tr>
            <tr v-if="assignments.length === 0">
              <td colspan="3" class="text-center text-gray-500">ยังไม่มีข้อมูล</td>
            </tr>
          </tbody>
        </v-table>
      </v-card-text>
    </v-card>
  </div>
</template>

