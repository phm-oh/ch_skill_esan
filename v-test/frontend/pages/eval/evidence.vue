<script setup>
definePageMeta({ layout: 'dashboard' })
import { ref, onMounted, watch } from 'vue'
import { useAuthStore } from '~/stores/auth'

const { $api } = useNuxtApp()
const auth = useAuthStore()

const periods = ref([])
const assignedEvaluatees = ref([])
const attachments = ref([])
const loading = ref(false)
const errorMsg = ref('')

const selectedPeriodId = ref(null)
const selectedEvaluateeId = ref(null)

async function loadPeriods() {
  loading.value = true
  try {
    const { data } = await $api.get('/api/periods/active')
    periods.value = data.map(p => ({ ...p, name_th: p.name_th || p.name || p.title }))
    if (periods.value.length) {
      selectedPeriodId.value = periods.value[0].id
      await loadAssignedEvaluatees()
    }
  } catch (e) {
    errorMsg.value = e.response?.data?.message || e.message
  } finally {
    loading.value = false
  }
}

async function loadAssignedEvaluatees() {
  if (!selectedPeriodId.value || !auth.user?.id) return
  try {
    const { data } = await $api.get('/api/assignments', {
      params: { 
        period_id: selectedPeriodId.value,
        evaluator_id: auth.user.id
      }
    })
    const assignments = data.data || data || []
    assignedEvaluatees.value = assignments.map(a => ({
      id: a.evaluatee_id,
      name: a.evaluatee_name || `User #${a.evaluatee_id}`,
      email: a.evaluatee_email || ''
    }))
    if (assignedEvaluatees.value.length) {
      selectedEvaluateeId.value = assignedEvaluatees.value[0].id
      await loadAttachments()
    } else {
      attachments.value = []
    }
  } catch (e) {
    errorMsg.value = e.response?.data?.message || e.message
  }
}

async function loadAttachments() {
  if (!selectedPeriodId.value || !selectedEvaluateeId.value) return
  loading.value = true
  errorMsg.value = ''
  try {
    const { data } = await $api.get(`/api/upload/evaluatee/${selectedEvaluateeId.value}`, {
      params: { period_id: selectedPeriodId.value }
    })
    attachments.value = data.data || []
  } catch (e) {
    errorMsg.value = e.response?.data?.message || e.message
  } finally {
    loading.value = false
  }
}

watch(selectedPeriodId, async () => {
  await loadAssignedEvaluatees()
})

watch(selectedEvaluateeId, async () => {
  await loadAttachments()
})

onMounted(() => {
  loadPeriods()
})
</script>

<template>
  <div class="p-4">
    <h1 class="text-xl font-bold mb-4">ดูหลักฐานจาก Evaluatee</h1>

    <v-alert v-if="errorMsg" type="error" class="mb-4">{{ errorMsg }}</v-alert>

    <v-card class="mb-4">
      <v-card-title>เลือกข้อมูล</v-card-title>
      <v-card-text>
        <v-select
          v-model="selectedPeriodId"
          :items="periods"
          item-title="name_th"
          item-value="id"
          label="รอบการประเมิน (Period)"
          density="comfortable"
          class="mb-3"
        />
        <v-select
          v-model="selectedEvaluateeId"
          :items="assignedEvaluatees"
          item-title="name"
          item-value="id"
          label="ผู้ถูกประเมิน (Evaluatee)"
          density="comfortable"
          :disabled="!selectedPeriodId || assignedEvaluatees.length === 0"
        />
      </v-card-text>
    </v-card>

    <v-card>
      <v-card-title>หลักฐานที่อัปโหลด</v-card-title>
      <v-card-text>
        <v-alert v-if="!selectedPeriodId || !selectedEvaluateeId" type="info" class="mb-4">
          กรุณาเลือก Period และ Evaluatee
        </v-alert>
        <v-alert v-else-if="assignedEvaluatees.length === 0" type="warning" class="mb-4">
          ไม่มี evaluatee ที่ได้รับมอบหมายในรอบนี้
        </v-alert>
        <v-table v-else>
          <thead>
            <tr>
              <th>ID</th>
              <th>ชื่อไฟล์</th>
              <th>Indicator ID</th>
              <th>Evidence Type ID</th>
              <th>ขนาด (bytes)</th>
              <th>MIME Type</th>
              <th>หมายเหตุ</th>
              <th>วันที่อัปโหลด</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="att in attachments" :key="att.id">
              <td>{{ att.id }}</td>
              <td>{{ att.file_name }}</td>
              <td>{{ att.indicator_id }}</td>
              <td>{{ att.evidence_type_id }}</td>
              <td>{{ att.size_bytes }}</td>
              <td>{{ att.mime_type }}</td>
              <td>{{ att.note || '-' }}</td>
              <td>{{ att.created_at }}</td>
              <td>
                <a v-if="att.url" :href="`http://localhost:7000${att.url}`" target="_blank">
                  <v-btn size="small" color="primary">ดูไฟล์</v-btn>
                </a>
              </td>
            </tr>
            <tr v-if="attachments.length === 0">
              <td colspan="9" class="text-center text-gray-500">ยังไม่มีหลักฐานที่อัปโหลด</td>
            </tr>
          </tbody>
        </v-table>
      </v-card-text>
    </v-card>
  </div>
</template>

