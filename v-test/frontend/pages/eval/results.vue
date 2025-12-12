<script setup>
definePageMeta({ layout: 'dashboard' })
import { ref, onMounted } from 'vue'
import { useAuthStore } from '~/stores/auth'

const { $api } = useNuxtApp()
const auth = useAuthStore()

const periods = ref([])
const results = ref([])
const loading = ref(false)
const errorMsg = ref('')

const form = ref({
  period_id: null,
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

async function loadResults() {
  if (!form.value.period_id) return
  loading.value = true
  try {
    const { data } = await $api.get('/api/results', {
      params: {
        period_id: form.value.period_id,
        evaluatee_id: form.value.evaluatee_id
      }
    })
    results.value = data.data || []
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
    <h1 class="text-xl font-bold mb-4">ผลการประเมิน</h1>

    <v-alert v-if="errorMsg" type="error" class="mb-4">{{ errorMsg }}</v-alert>

    <v-card class="mb-4">
      <v-card-text>
        <v-select
          v-model="form.period_id"
          :items="periods"
          item-title="name_th"
          item-value="id"
          label="Period"
          @update:model-value="loadResults()"
        />
        <v-text-field
          v-model.number="form.evaluatee_id"
          type="number"
          label="Evaluatee ID (optional)"
          @update:model-value="loadResults()"
          class="mt-3"
        />
      </v-card-text>
    </v-card>

    <v-card>
      <v-card-title>รายการ Results</v-card-title>
      <v-card-text>
        <v-table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Evaluatee ID</th>
              <th>Indicator ID</th>
              <th>Score</th>
              <th>Yes/No</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in results" :key="r.id">
              <td>{{ r.id }}</td>
              <td>{{ r.evaluatee_id }}</td>
              <td>{{ r.indicator_id }}</td>
              <td>{{ r.score || '-' }}</td>
              <td>{{ r.value_yes_no !== null ? (r.value_yes_no ? 'ใช่' : 'ไม่') : '-' }}</td>
              <td>{{ r.status }}</td>
            </tr>
            <tr v-if="results.length === 0">
              <td colspan="6" class="text-center text-gray-500">ยังไม่มีข้อมูล</td>
            </tr>
          </tbody>
        </v-table>
      </v-card-text>
    </v-card>
  </div>
</template>

