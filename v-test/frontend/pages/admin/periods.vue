<script setup>
definePageMeta({ layout: 'dashboard' })
import { ref, onMounted } from 'vue'

const { $api } = useNuxtApp()

const periods = ref([])
const loading = ref(false)
const errorMsg = ref('')
const successMsg = ref('')
const showForm = ref(false)
const editingPeriod = ref(null)

const form = ref({
  code: '',
  name_th: '',
  buddhist_year: null,
  start_date: '',
  end_date: '',
  is_active: 0
})

async function loadPeriods() {
  loading.value = true
  errorMsg.value = ''
  try {
    const { data } = await $api.get('/api/periods')
    periods.value = data || []
  } catch (e) {
    errorMsg.value = e.response?.data?.message || e.message
  } finally {
    loading.value = false
  }
}

function openForm(period = null) {
  editingPeriod.value = period
  if (period) {
    form.value = {
      code: period.code,
      name_th: period.name_th,
      buddhist_year: period.buddhist_year,
      start_date: period.start_date,
      end_date: period.end_date,
      is_active: period.is_active ? 1 : 0
    }
  } else {
    form.value = {
      code: '',
      name_th: '',
      buddhist_year: null,
      start_date: '',
      end_date: '',
      is_active: 0
    }
  }
  showForm.value = true
}

function closeForm() {
  showForm.value = false
  editingPeriod.value = null
  form.value = {
    code: '',
    name_th: '',
    buddhist_year: null,
    start_date: '',
    end_date: '',
    is_active: 0
  }
}

async function submit() {
  errorMsg.value = ''
  successMsg.value = ''
  if (!form.value.code || !form.value.name_th) {
    errorMsg.value = 'กรุณากรอก Code และ Name'
    return
  }

  loading.value = true
  try {
    if (editingPeriod.value) {
      await $api.put(`/api/periods/${editingPeriod.value.id}`, form.value)
      successMsg.value = 'แก้ไขสำเร็จ'
    } else {
      await $api.post('/api/periods', form.value)
      successMsg.value = 'สร้างสำเร็จ'
    }
    closeForm()
    await loadPeriods()
  } catch (e) {
    errorMsg.value = e.response?.data?.message || e.message
  } finally {
    loading.value = false
  }
}

async function toggleActive(period) {
  errorMsg.value = ''
  successMsg.value = ''
  loading.value = true
  try {
    await $api.patch(`/api/periods/${period.id}/activate`, {
      is_active: period.is_active ? 0 : 1
    })
    successMsg.value = 'เปลี่ยนสถานะสำเร็จ'
    await loadPeriods()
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
    <h1 class="text-xl font-bold mb-4">จัดการ Periods</h1>

    <v-alert v-if="errorMsg" type="error" class="mb-4">{{ errorMsg }}</v-alert>
    <v-alert v-if="successMsg" type="success" class="mb-4">{{ successMsg }}</v-alert>

    <v-card class="mb-4">
      <v-card-title class="d-flex justify-space-between align-center">
        <span>รายการ Periods</span>
        <v-btn color="primary" @click="openForm()">สร้าง Period ใหม่</v-btn>
      </v-card-title>
      <v-card-text>
        <v-table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Code</th>
              <th>Name</th>
              <th>Year</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Active</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in periods" :key="p.id">
              <td>{{ p.id }}</td>
              <td>{{ p.code }}</td>
              <td>{{ p.name_th }}</td>
              <td>{{ p.buddhist_year }}</td>
              <td>{{ p.start_date }}</td>
              <td>{{ p.end_date }}</td>
              <td>{{ p.is_active ? 'ใช่' : 'ไม่' }}</td>
              <td>
                <v-btn size="small" @click="openForm(p)" class="mr-2">แก้ไข</v-btn>
                <v-btn 
                  size="small" 
                  :color="p.is_active ? 'error' : 'success'"
                  @click="toggleActive(p)"
                >
                  {{ p.is_active ? 'ปิด' : 'เปิด' }}
                </v-btn>
              </td>
            </tr>
            <tr v-if="periods.length === 0">
              <td colspan="8" class="text-center text-gray-500">ยังไม่มีข้อมูล</td>
            </tr>
          </tbody>
        </v-table>
      </v-card-text>
    </v-card>

    <!-- Form Dialog -->
    <v-dialog v-model="showForm" max-width="600">
      <v-card>
        <v-card-title>{{ editingPeriod ? 'แก้ไข Period' : 'สร้าง Period ใหม่' }}</v-card-title>
        <v-card-text>
          <v-text-field
            v-model="form.code"
            label="Code"
            required
            class="mb-3"
          />
          <v-text-field
            v-model="form.name_th"
            label="Name (TH)"
            required
            class="mb-3"
          />
          <v-text-field
            v-model.number="form.buddhist_year"
            label="Buddhist Year"
            type="number"
            class="mb-3"
          />
          <v-text-field
            v-model="form.start_date"
            label="Start Date"
            type="date"
            class="mb-3"
          />
          <v-text-field
            v-model="form.end_date"
            label="End Date"
            type="date"
            class="mb-3"
          />
          <v-checkbox
            v-model="form.is_active"
            :true-value="1"
            :false-value="0"
            label="Active"
          />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn @click="closeForm">ยกเลิก</v-btn>
          <v-btn color="primary" @click="submit" :loading="loading">บันทึก</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>
