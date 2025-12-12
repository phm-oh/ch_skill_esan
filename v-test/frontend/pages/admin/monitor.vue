<script setup>
definePageMeta({ layout: 'dashboard' })
import { ref, onMounted } from 'vue'

const { $api } = useNuxtApp()

const periods = ref([])
const progress = ref(null)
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

async function loadProgress() {
  if (!form.value.period_id) return
  loading.value = true
  try {
    const { data } = await $api.get('/api/reports/progress', {
      params: { period_id: form.value.period_id }
    })
    progress.value = data.data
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
    <h1 class="text-xl font-bold mb-4">ติดตามความคืบหน้า</h1>

    <v-alert v-if="errorMsg" type="error" class="mb-4">{{ errorMsg }}</v-alert>

    <v-card class="mb-4">
      <v-card-text>
        <v-select
          v-model="form.period_id"
          :items="periods"
          item-title="name_th"
          item-value="id"
          label="Period"
          @update:model-value="loadProgress()"
        />
      </v-card-text>
    </v-card>

    <v-card v-if="progress">
      <v-card-title>สรุปความคืบหน้า</v-card-title>
      <v-card-text>
        <div class="grid grid-cols-4 gap-4 mb-4">
          <div>
            <div class="text-sm text-gray-500">Total</div>
            <div class="text-2xl font-bold">{{ progress.total_evaluatees }}</div>
          </div>
          <div>
            <div class="text-sm text-gray-500">Submitted</div>
            <div class="text-2xl font-bold text-green-600">{{ progress.submitted_evaluatees }}</div>
          </div>
          <div>
            <div class="text-sm text-gray-500">Pending</div>
            <div class="text-2xl font-bold text-orange-600">{{ progress.pending_evaluatees }}</div>
          </div>
          <div>
            <div class="text-sm text-gray-500">Progress</div>
            <div class="text-2xl font-bold">{{ progress.progress_percentage }}%</div>
          </div>
        </div>
        <v-table>
          <thead>
            <tr>
              <th>Evaluatee</th>
              <th>Submitted</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="e in progress.evaluatees" :key="e.evaluatee_id">
              <td>{{ e.evaluatee_name }}</td>
              <td>{{ e.submitted_count }}</td>
              <td>
                <v-chip :color="e.is_completed ? 'success' : 'warning'" size="small">
                  {{ e.is_completed ? 'เสร็จ' : 'ยังไม่เสร็จ' }}
                </v-chip>
              </td>
            </tr>
            <tr v-if="progress.evaluatees.length === 0">
              <td colspan="3" class="text-center text-gray-500">ยังไม่มีข้อมูล</td>
            </tr>
          </tbody>
        </v-table>
      </v-card-text>
    </v-card>
  </div>
</template>

