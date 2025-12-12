<script setup>
definePageMeta({ layout: 'dashboard' })
import { ref, onMounted, watch } from 'vue'

const { $api } = useNuxtApp()

const topics = ref([])
const indicators = ref([])
const loading = ref(false)
const errorMsg = ref('')
const successMsg = ref('')
const selectedTopicId = ref(null)

// Form states
const showTopicForm = ref(false)
const editingTopic = ref(null)
const topicForm = ref({
  code: '',
  title_th: '',
  description: '',
  weight: 0,
  active: 1
})

const showIndicatorForm = ref(false)
const editingIndicator = ref(null)
const indicatorForm = ref({
  topic_id: null,
  code: '',
  name_th: '',
  description: '',
  type: 'score_1_4',
  weight: 1,
  min_score: 1,
  max_score: 4,
  active: 1
})

async function loadTopics() {
  loading.value = true
  errorMsg.value = ''
  try {
    const { data } = await $api.get('/api/topics')
    topics.value = data || []
  } catch (e) {
    errorMsg.value = e.response?.data?.message || e.message
  } finally {
    loading.value = false
  }
}

async function loadIndicators() {
  if (!selectedTopicId.value) {
    indicators.value = []
    return
  }
  loading.value = true
  try {
    const { data } = await $api.get('/api/indicators', {
      params: { topic_id: selectedTopicId.value }
    })
    indicators.value = data || []
  } catch (e) {
    errorMsg.value = e.response?.data?.message || e.message
  } finally {
    loading.value = false
  }
}

// Topic functions
function openTopicForm(topic = null) {
  editingTopic.value = topic
  if (topic) {
    topicForm.value = {
      code: topic.code,
      title_th: topic.title_th,
      description: topic.description || '',
      weight: topic.weight || 0,
      active: topic.active ? 1 : 0
    }
  } else {
    topicForm.value = {
      code: '',
      title_th: '',
      description: '',
      weight: 0,
      active: 1
    }
  }
  showTopicForm.value = true
}

function closeTopicForm() {
  showTopicForm.value = false
  editingTopic.value = null
}

async function submitTopic() {
  errorMsg.value = ''
  successMsg.value = ''
  if (!topicForm.value.code || !topicForm.value.title_th) {
    errorMsg.value = 'กรุณากรอก Code และ Title'
    return
  }

  loading.value = true
  try {
    if (editingTopic.value) {
      await $api.put(`/api/topics/${editingTopic.value.id}`, topicForm.value)
      successMsg.value = 'แก้ไข Topic สำเร็จ'
    } else {
      await $api.post('/api/topics', topicForm.value)
      successMsg.value = 'สร้าง Topic สำเร็จ'
    }
    closeTopicForm()
    await loadTopics()
  } catch (e) {
    errorMsg.value = e.response?.data?.message || e.message
  } finally {
    loading.value = false
  }
}

async function deleteTopic(topic) {
  if (!confirm(`ต้องการลบ Topic "${topic.title_th}" หรือไม่?`)) return
  
  errorMsg.value = ''
  successMsg.value = ''
  loading.value = true
  try {
    await $api.delete(`/api/topics/${topic.id}`)
    successMsg.value = 'ลบ Topic สำเร็จ'
    if (selectedTopicId.value === topic.id) {
      selectedTopicId.value = null
    }
    await loadTopics()
  } catch (e) {
    errorMsg.value = e.response?.data?.message || e.message
  } finally {
    loading.value = false
  }
}

// Indicator functions
function openIndicatorForm(indicator = null) {
  editingIndicator.value = indicator
  if (indicator) {
    indicatorForm.value = {
      topic_id: indicator.topic_id,
      code: indicator.code,
      name_th: indicator.name_th,
      description: indicator.description || '',
      type: indicator.type,
      weight: indicator.weight || 1,
      min_score: indicator.min_score || 1,
      max_score: indicator.max_score || 4,
      active: indicator.active ? 1 : 0
    }
  } else {
    indicatorForm.value = {
      topic_id: selectedTopicId.value,
      code: '',
      name_th: '',
      description: '',
      type: 'score_1_4',
      weight: 1,
      min_score: 1,
      max_score: 4,
      active: 1
    }
  }
  showIndicatorForm.value = true
}

function closeIndicatorForm() {
  showIndicatorForm.value = false
  editingIndicator.value = null
}

async function submitIndicator() {
  errorMsg.value = ''
  successMsg.value = ''
  if (!indicatorForm.value.topic_id || !indicatorForm.value.code || !indicatorForm.value.name_th) {
    errorMsg.value = 'กรุณากรอก Topic, Code และ Name'
    return
  }

  loading.value = true
  try {
    if (editingIndicator.value) {
      await $api.put(`/api/indicators/${editingIndicator.value.id}`, indicatorForm.value)
      successMsg.value = 'แก้ไข Indicator สำเร็จ'
    } else {
      await $api.post('/api/indicators', indicatorForm.value)
      successMsg.value = 'สร้าง Indicator สำเร็จ'
    }
    closeIndicatorForm()
    await loadIndicators()
  } catch (e) {
    errorMsg.value = e.response?.data?.message || e.message
  } finally {
    loading.value = false
  }
}

async function deleteIndicator(indicator) {
  if (!confirm(`ต้องการลบ Indicator "${indicator.name_th}" หรือไม่?`)) return
  
  errorMsg.value = ''
  successMsg.value = ''
  loading.value = true
  try {
    await $api.delete(`/api/indicators/${indicator.id}`)
    successMsg.value = 'ลบ Indicator สำเร็จ'
    await loadIndicators()
  } catch (e) {
    errorMsg.value = e.response?.data?.message || e.message
  } finally {
    loading.value = false
  }
}

watch(selectedTopicId, loadIndicators)

onMounted(() => {
  loadTopics()
})
</script>

<template>
  <div class="p-4">
    <h1 class="text-xl font-bold mb-4">จัดการ Topics และ Indicators</h1>

    <v-alert v-if="errorMsg" type="error" class="mb-4">{{ errorMsg }}</v-alert>
    <v-alert v-if="successMsg" type="success" class="mb-4">{{ successMsg }}</v-alert>

    <v-row>
      <!-- Topics -->
      <v-col cols="12" md="6">
        <v-card>
          <v-card-title class="d-flex justify-space-between align-center">
            <span>รายการ Topics</span>
            <v-btn color="primary" size="small" @click="openTopicForm()">สร้าง Topic</v-btn>
          </v-card-title>
          <v-card-text>
            <v-table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Code</th>
                  <th>Title</th>
                  <th>Weight</th>
                  <th>Active</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr 
                  v-for="t in topics" 
                  :key="t.id"
                  :class="{ 'bg-blue-lighten-4': selectedTopicId === t.id }"
                  @click="selectedTopicId = t.id"
                  style="cursor: pointer;"
                >
                  <td>{{ t.id }}</td>
                  <td>{{ t.code }}</td>
                  <td>{{ t.title_th }}</td>
                  <td>{{ t.weight }}</td>
                  <td>{{ t.active ? 'ใช่' : 'ไม่' }}</td>
                  <td @click.stop>
                    <v-btn size="small" @click="openTopicForm(t)" class="mr-1">แก้ไข</v-btn>
                    <v-btn size="small" color="error" @click="deleteTopic(t)">ลบ</v-btn>
                  </td>
                </tr>
                <tr v-if="topics.length === 0">
                  <td colspan="6" class="text-center text-gray-500">ยังไม่มีข้อมูล</td>
                </tr>
              </tbody>
            </v-table>
          </v-card-text>
        </v-card>
      </v-col>

      <!-- Indicators -->
      <v-col cols="12" md="6">
        <v-card>
          <v-card-title class="d-flex justify-space-between align-center">
            <div>
              <span>Indicators</span>
              <span v-if="selectedTopicId" class="text-caption ml-2">
                (Topic ID: {{ selectedTopicId }})
              </span>
            </div>
            <v-btn 
              v-if="selectedTopicId"
              color="primary" 
              size="small" 
              @click="openIndicatorForm()"
            >
              สร้าง Indicator
            </v-btn>
          </v-card-title>
          <v-card-text>
            <v-alert v-if="!selectedTopicId" type="info" class="mb-4">
              กรุณาเลือก Topic เพื่อดู Indicators
            </v-alert>
            <v-table v-else>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Code</th>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="ind in indicators" :key="ind.id">
                  <td>{{ ind.id }}</td>
                  <td>{{ ind.code }}</td>
                  <td>{{ ind.name_th }}</td>
                  <td>{{ ind.type }}</td>
                  <td>
                    <v-btn size="small" @click="openIndicatorForm(ind)" class="mr-1">แก้ไข</v-btn>
                    <v-btn size="small" color="error" @click="deleteIndicator(ind)">ลบ</v-btn>
                  </td>
                </tr>
                <tr v-if="indicators.length === 0">
                  <td colspan="5" class="text-center text-gray-500">ยังไม่มี Indicators ใน Topic นี้</td>
                </tr>
              </tbody>
            </v-table>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Topic Form Dialog -->
    <v-dialog v-model="showTopicForm" max-width="600">
      <v-card>
        <v-card-title>{{ editingTopic ? 'แก้ไข Topic' : 'สร้าง Topic ใหม่' }}</v-card-title>
        <v-card-text>
          <v-text-field v-model="topicForm.code" label="Code" required class="mb-3" />
          <v-text-field v-model="topicForm.title_th" label="Title (TH)" required class="mb-3" />
          <v-textarea v-model="topicForm.description" label="Description" class="mb-3" />
          <v-text-field v-model.number="topicForm.weight" label="Weight" type="number" class="mb-3" />
          <v-checkbox v-model="topicForm.active" :true-value="1" :false-value="0" label="Active" />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn @click="closeTopicForm">ยกเลิก</v-btn>
          <v-btn color="primary" @click="submitTopic" :loading="loading">บันทึก</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Indicator Form Dialog -->
    <v-dialog v-model="showIndicatorForm" max-width="700">
      <v-card>
        <v-card-title>{{ editingIndicator ? 'แก้ไข Indicator' : 'สร้าง Indicator ใหม่' }}</v-card-title>
        <v-card-text>
          <v-select
            v-model.number="indicatorForm.topic_id"
            :items="topics"
            item-title="title_th"
            item-value="id"
            label="Topic"
            required
            class="mb-3"
          />
          <v-text-field v-model="indicatorForm.code" label="Code" required class="mb-3" />
          <v-text-field v-model="indicatorForm.name_th" label="Name (TH)" required class="mb-3" />
          <v-textarea v-model="indicatorForm.description" label="Description" class="mb-3" />
          <v-select
            v-model="indicatorForm.type"
            :items="[
              { title: 'Score 1-4', value: 'score_1_4' },
              { title: 'Yes/No', value: 'yes_no' },
              { title: 'File URL', value: 'file_url' }
            ]"
            label="Type"
            class="mb-3"
          />
          <v-text-field v-model.number="indicatorForm.weight" label="Weight" type="number" class="mb-3" />
          <v-row>
            <v-col cols="6">
              <v-text-field v-model.number="indicatorForm.min_score" label="Min Score" type="number" />
            </v-col>
            <v-col cols="6">
              <v-text-field v-model.number="indicatorForm.max_score" label="Max Score" type="number" />
            </v-col>
          </v-row>
          <v-checkbox v-model="indicatorForm.active" :true-value="1" :false-value="0" label="Active" />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn @click="closeIndicatorForm">ยกเลิก</v-btn>
          <v-btn color="primary" @click="submitIndicator" :loading="loading">บันทึก</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>
