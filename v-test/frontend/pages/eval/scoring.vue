<script setup>
definePageMeta({ layout: 'dashboard' })
import { ref, onMounted } from 'vue'
import { useAuthStore } from '~/stores/auth'

const { $api } = useNuxtApp()
const auth = useAuthStore()

const periods = ref([])
const evaluatees = ref([])
const indicators = ref([])
const results = ref([])
const loading = ref(false)
const errorMsg = ref('')
const successMsg = ref('')

const form = ref({
  period_id: null,
  evaluatee_id: null,
  indicator_id: null,
  score: null,
  value_yes_no: null,
  notes: ''
})

async function loadPeriods() {
  try {
    const { data } = await $api.get('/api/periods/active')
    periods.value = data || []
  } catch (e) {
    errorMsg.value = e.response?.data?.message || e.message
  }
}

async function loadEvaluatees() {
  if (!form.value.period_id) return
  try {
    const { data } = await $api.get('/api/assignments', {
      params: { period_id: form.value.period_id, evaluator_id: auth.user.id }
    })
    const ids = [...new Set((data.data || []).map(a => a.evaluatee_id))]
    const users = await Promise.all(ids.map(id => 
      $api.get(`/api/users/${id}`).then(r => r.data.data).catch(() => null)
    ))
    evaluatees.value = users.filter(u => u)
  } catch (e) {
    errorMsg.value = e.response?.data?.message || e.message
  }
}

async function loadIndicators() {
  if (!form.value.period_id) return
  try {
    const { data } = await $api.get('/api/indicators', {
      params: { period_id: form.value.period_id }
    })
    indicators.value = data || []
  } catch (e) {
    errorMsg.value = e.response?.data?.message || e.message
  }
}

async function loadResults() {
  if (!form.value.period_id || !form.value.evaluatee_id) return
  try {
    const { data } = await $api.get('/api/results', {
      params: { period_id: form.value.period_id, evaluatee_id: form.value.evaluatee_id }
    })
    results.value = data.data || []
  } catch (e) {
    errorMsg.value = e.response?.data?.message || e.message
  }
}

async function submit() {
  if (!form.value.period_id || !form.value.evaluatee_id || !form.value.indicator_id) {
    errorMsg.value = 'กรุณากรอกข้อมูลให้ครบ'
    return
  }
  if (form.value.score == null && form.value.value_yes_no == null) {
    errorMsg.value = 'กรุณากรอก Score หรือ Yes/No'
    return
  }

  loading.value = true
  errorMsg.value = ''
  try {
    await $api.post('/api/results', {
      period_id: form.value.period_id,
      evaluatee_id: form.value.evaluatee_id,
      indicator_id: form.value.indicator_id,
      score: form.value.score,
      value_yes_no: form.value.value_yes_no,
      notes: form.value.notes
    })
    successMsg.value = 'บันทึกสำเร็จ'
    form.value.indicator_id = null
    form.value.score = null
    form.value.value_yes_no = null
    form.value.notes = ''
    await loadResults()
  } catch (e) {
    errorMsg.value = e.response?.data?.message || e.message
  } finally {
    loading.value = false
  }
}

async function submitResult(id) {
  try {
    await $api.patch(`/api/results/${id}/submit`)
    successMsg.value = 'Submit สำเร็จ'
    await loadResults()
  } catch (e) {
    errorMsg.value = e.response?.data?.message || e.message
  }
}

onMounted(() => {
  loadPeriods()
})
</script>

<template>
  <div class="p-4">
    <h1 class="text-xl font-bold mb-4">ให้คะแนน</h1>

    <v-alert v-if="errorMsg" type="error" class="mb-4">{{ errorMsg }}</v-alert>
    <v-alert v-if="successMsg" type="success" class="mb-4">{{ successMsg }}</v-alert>

    <v-card class="mb-4">
      <v-card-text>
        <v-select
          v-model="form.period_id"
          :items="periods"
          item-title="name_th"
          item-value="id"
          label="Period"
          @update:model-value="loadEvaluatees(); loadIndicators()"
        />
        <v-select
          v-model="form.evaluatee_id"
          :items="evaluatees"
          item-title="name_th"
          item-value="id"
          label="Evaluatee"
          @update:model-value="loadResults()"
          class="mt-3"
        />
        <v-select
          v-model="form.indicator_id"
          :items="indicators"
          :item-title="i => i.code ? `${i.code} - ${i.name_th}` : i.name_th"
          item-value="id"
          label="Indicator"
          class="mt-3"
        />
        <v-text-field
          v-if="form.indicator_id && indicators.find(i => i.id === form.indicator_id)?.type === 'score_1_4'"
          v-model.number="form.score"
          type="number"
          label="Score (1-4)"
          min="1"
          max="4"
          class="mt-3"
        />
        <v-select
          v-if="form.indicator_id && indicators.find(i => i.id === form.indicator_id)?.type === 'yes_no'"
          v-model.number="form.value_yes_no"
          :items="[{title: 'ใช่', value: 1}, {title: 'ไม่', value: 0}]"
          label="Yes/No"
          class="mt-3"
        />
        <v-textarea
          v-model="form.notes"
          label="หมายเหตุ"
          class="mt-3"
        />
        <v-btn
          color="primary"
          @click="submit"
          :loading="loading"
          :disabled="!form.period_id || !form.evaluatee_id || !form.indicator_id"
          class="mt-3"
        >
          บันทึก
        </v-btn>
      </v-card-text>
    </v-card>

    <v-card>
      <v-card-title>ผลการประเมิน</v-card-title>
      <v-card-text>
        <v-table>
          <thead>
            <tr>
              <th>Indicator</th>
              <th>Score</th>
              <th>Yes/No</th>
              <th>Notes</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in results" :key="r.id">
              <td>{{ indicators.find(i => i.id === r.indicator_id)?.name_th || r.indicator_id }}</td>
              <td>{{ r.score || '-' }}</td>
              <td>{{ r.value_yes_no !== null ? (r.value_yes_no ? 'ใช่' : 'ไม่') : '-' }}</td>
              <td>{{ r.notes || '-' }}</td>
              <td>{{ r.status }}</td>
              <td>
                <v-btn
                  v-if="r.status === 'draft'"
                  size="small"
                  color="success"
                  @click="submitResult(r.id)"
                >
                  Submit
                </v-btn>
              </td>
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

