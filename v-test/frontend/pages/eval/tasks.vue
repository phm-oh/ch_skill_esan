<script setup>
definePageMeta({ layout: 'dashboard' })
import { ref, onMounted } from 'vue'
import { useAuthStore } from '~/stores/auth'

const { $api } = useNuxtApp()
const auth = useAuthStore()

const periods = ref([])
const tasks = ref([])
const loading = ref(false)
const errorMsg = ref('')

const form = ref({
  period_id: null
})

async function loadPeriods() {
  try {
    const { data } = await $api.get('/api/periods/active')
    periods.value = data || []
  } catch (e) {
    errorMsg.value = e.response?.data?.message || e.message
  }
}

async function loadTasks() {
  if (!form.value.period_id) return
  loading.value = true
  try {
    const { data } = await $api.get('/api/assignments', {
      params: { period_id: form.value.period_id, evaluator_id: auth.user.id }
    })
    const assignments = data.data || []
    const evaluateeIds = [...new Set(assignments.map(a => a.evaluatee_id))]
    const users = await Promise.all(evaluateeIds.map(id =>
      $api.get(`/api/users/${id}`).then(r => r.data.data).catch(() => null)
    ))
    tasks.value = assignments.map(a => ({
      ...a,
      evaluatee: users.find(u => u && u.id === a.evaluatee_id)
    }))
  } catch (e) {
    errorMsg.value = e.response?.data?.message || e.message
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadPeriods()
})
</script>

<template>
  <div class="p-4">
    <h1 class="text-xl font-bold mb-4">งานที่ได้รับมอบหมาย</h1>

    <v-alert v-if="errorMsg" type="error" class="mb-4">{{ errorMsg }}</v-alert>

    <v-card class="mb-4">
      <v-card-text>
        <v-select
          v-model="form.period_id"
          :items="periods"
          item-title="name_th"
          item-value="id"
          label="Period"
          @update:model-value="loadTasks()"
        />
      </v-card-text>
    </v-card>

    <v-card>
      <v-card-title>รายการ Tasks</v-card-title>
      <v-card-text>
        <v-table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Evaluatee</th>
              <th>Email</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="t in tasks" :key="t.id">
              <td>{{ t.id }}</td>
              <td>{{ t.evaluatee?.name_th || t.evaluatee_id }}</td>
              <td>{{ t.evaluatee?.email || '-' }}</td>
              <td>
                <NuxtLink :to="`/eval/scoring?period_id=${t.period_id}&evaluatee_id=${t.evaluatee_id}`">
                  <v-btn size="small" color="primary">ให้คะแนน</v-btn>
                </NuxtLink>
              </td>
            </tr>
            <tr v-if="tasks.length === 0">
              <td colspan="4" class="text-center text-gray-500">ยังไม่มีงานที่ได้รับมอบหมาย</td>
            </tr>
          </tbody>
        </v-table>
      </v-card-text>
    </v-card>
  </div>
</template>

