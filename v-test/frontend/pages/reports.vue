<script setup>
definePageMeta({ layout: 'dashboard' })
import { ref, onMounted } from 'vue'

const { $api } = useNuxtApp()

const periods = ref([])
const progress = ref(null)
const normalized = ref(null)
const loading = ref(false)
const errorMsg = ref('')

const form = ref({
  period_id: null,
  base: 60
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

async function loadNormalized() {
  if (!form.value.period_id) return
  loading.value = true
  try {
    const { data } = await $api.get('/api/reports/normalized', {
      params: { period_id: form.value.period_id, base: form.value.base }
    })
    normalized.value = data.data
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
    <h1 class="text-xl font-bold mb-4">รายงานผลการประเมิน</h1>

    <v-alert v-if="errorMsg" type="error" class="mb-4">{{ errorMsg }}</v-alert>

    <v-card class="mb-4">
      <v-card-title>เลือก Period</v-card-title>
      <v-card-text>
        <v-select
          v-model="form.period_id"
          :items="periods"
          item-title="name_th"
          item-value="id"
          label="Period"
          @update:model-value="loadProgress(); loadNormalized()"
        />
        <v-text-field
          v-model.number="form.base"
          type="number"
          label="Base Score"
          @update:model-value="loadNormalized()"
          class="mt-3"
        />
      </v-card-text>
    </v-card>

    <v-card class="mb-4" v-if="progress">
      <v-card-title>ความคืบหน้า</v-card-title>
      <v-card-text>
        <div class="grid grid-cols-4 gap-4">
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
      </v-card-text>
    </v-card>

    <v-card v-if="normalized">
      <v-card-title>คะแนน Normalized</v-card-title>
      <v-card-text>
        <v-table>
          <thead>
            <tr>
              <th>Evaluatee</th>
              <th>Average</th>
              <th>Count</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="s in normalized.summary" :key="s.evaluatee_id">
              <td>{{ s.evaluatee_name }}</td>
              <td>{{ s.average_normalized }}</td>
              <td>{{ s.count }}</td>
            </tr>
            <tr v-if="normalized.summary.length === 0">
              <td colspan="3" class="text-center text-gray-500">ยังไม่มีข้อมูล</td>
            </tr>
          </tbody>
        </v-table>
      </v-card-text>
    </v-card>
  </div>
</template>

