<script setup>
definePageMeta({ layout: 'dashboard' })
import { ref, onMounted, watch } from 'vue'
import { useAuthStore } from '~/stores/auth'

const { $api } = useNuxtApp()
const auth = useAuthStore()

const periods = ref([])
const indicators = ref([])
const selfResults = ref([])
const evaluatorResults = ref([])
const loading = ref(false)
const errorMsg = ref('')

const selectedPeriodId = ref(null)

async function loadPeriods() {
  loading.value = true
  try {
    const { data } = await $api.get('/api/periods/active')
    periods.value = data || []
    if (periods.value.length && !selectedPeriodId.value) {
      selectedPeriodId.value = periods.value[0].id
      await loadResults()
    }
  } catch (e) {
    errorMsg.value = e.response?.data?.message || e.message
  } finally {
    loading.value = false
  }
}

async function loadIndicators() {
  if (!selectedPeriodId.value) return
  try {
    const { data } = await $api.get('/api/indicators', {
      params: { period_id: selectedPeriodId.value }
    })
    indicators.value = data || []
  } catch (e) {
    errorMsg.value = e.response?.data?.message || e.message
  }
}

async function loadResults() {
  if (!selectedPeriodId.value || !auth.user?.id) return
  errorMsg.value = ''
  loading.value = true
  try {
    const { data } = await $api.get(`/api/results/evaluatee/${auth.user.id}`, {
      params: { period_id: selectedPeriodId.value }
    })
    selfResults.value = data.data?.self || []
    evaluatorResults.value = data.data?.evaluators || []
    await loadIndicators()
  } catch (e) {
    errorMsg.value = e.response?.data?.message || e.message
  } finally {
    loading.value = false
  }
}

watch(selectedPeriodId, loadResults)

onMounted(() => {
  loadPeriods()
})
</script>

<template>
  <div class="p-4">
    <h1 class="text-xl font-bold mb-4">ผลการประเมินของฉัน</h1>

    <v-alert v-if="errorMsg" type="error" class="mb-4">{{ errorMsg }}</v-alert>

    <v-card class="mb-4">
      <v-card-title>เลือกช่วงเวลา</v-card-title>
      <v-card-text>
        <v-select
          v-model="selectedPeriodId"
          :items="periods"
          item-title="name_th"
          item-value="id"
          label="รอบการประเมิน (Period)"
          density="comfortable"
          :loading="loading"
        />
      </v-card-text>
    </v-card>

    <!-- ผลการประเมินตัวเอง -->
    <v-card class="mb-4">
      <v-card-title>ผลการประเมินตัวเอง</v-card-title>
      <v-card-text>
        <v-table>
          <thead>
            <tr>
              <th>Indicator</th>
              <th>Score</th>
              <th>Yes/No</th>
              <th>Notes</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in selfResults" :key="r.id">
              <td>{{ indicators.find(i => i.id === r.indicator_id)?.name_th || r.indicator_id }}</td>
              <td>{{ r.score != null ? r.score : '-' }}</td>
              <td>{{ r.value_yes_no !== null ? (r.value_yes_no === 1 ? 'ใช่' : 'ไม่ใช่') : '-' }}</td>
              <td>{{ r.notes || '-' }}</td>
              <td>{{ r.status }}</td>
            </tr>
            <tr v-if="selfResults.length === 0">
              <td colspan="5" class="text-center text-gray-500">ยังไม่มีผลการประเมินตัวเอง</td>
            </tr>
          </tbody>
        </v-table>
      </v-card-text>
    </v-card>

    <!-- ผลการประเมินจาก Evaluators -->
    <v-card>
      <v-card-title>ผลการประเมินจาก Evaluators</v-card-title>
      <v-card-text>
        <v-table>
          <thead>
            <tr>
              <th>Evaluator ID</th>
              <th>Indicator</th>
              <th>Score</th>
              <th>Yes/No</th>
              <th>Notes</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in evaluatorResults" :key="r.id">
              <td>{{ r.evaluator_id }}</td>
              <td>{{ indicators.find(i => i.id === r.indicator_id)?.name_th || r.indicator_id }}</td>
              <td>{{ r.score != null ? r.score : '-' }}</td>
              <td>{{ r.value_yes_no !== null ? (r.value_yes_no === 1 ? 'ใช่' : 'ไม่ใช่') : '-' }}</td>
              <td>{{ r.notes || '-' }}</td>
              <td>{{ r.status }}</td>
            </tr>
            <tr v-if="evaluatorResults.length === 0">
              <td colspan="6" class="text-center text-gray-500">ยังไม่มีผลการประเมินจาก Evaluators</td>
            </tr>
          </tbody>
        </v-table>
      </v-card-text>
    </v-card>
  </div>
</template>

