<template>
  <div class="records">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>每日记录</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            添加记录
          </el-button>
        </div>
      </template>

      <!-- 筛选条件 -->
      <div class="filter-form">
        <el-form :inline="true" :model="filter">
          <el-form-item label="宝宝">
            <el-select v-model="filter.baby_id" placeholder="全部" clearable style="width: 150px">
              <el-option
                v-for="baby in babies"
                :key="baby.id"
                :label="baby.name"
                :value="baby.id"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="日期范围">
            <el-date-picker
              v-model="filter.dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
              style="width: 280px"
            />
          </el-form-item>

          <el-form-item>
            <el-button type="primary" @click="loadRecords">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table :data="records" stripe v-loading="loading" border>
        <el-table-column prop="baby_name" label="宝宝" width="100" fixed="left" />
        <el-table-column prop="record_date" label="日期" width="120" fixed="left">
          <template #default="{ row }">
            {{ formatDate(row.record_date) }}
          </template>
        </el-table-column>

        <el-table-column label="喂养次数" width="100" align="center">
          <template #default="{ row }">
            {{ row.feeding_count || 0 }}
          </template>
        </el-table-column>

        <el-table-column label="奶量(ml)" width="100" align="center">
          <template #default="{ row }">
            {{ row.feeding_records?.reduce((sum, r) => sum + (r.amount || 0), 0) || '-' }}
          </template>
        </el-table-column>

        <el-table-column label="排便次数" width="100" align="center">
          <template #default="{ row }">
            {{ row.diaper_records?.filter(r => r.type === 'poop').length || 0 }}
          </template>
        </el-table-column>

        <el-table-column label="排尿次数" width="100" align="center">
          <template #default="{ row }">
            {{ row.diaper_records?.filter(r => r.type === 'pee').length || 0 }}
          </template>
        </el-table-column>

        <el-table-column label="睡眠时长(分钟)" width="130" align="center">
          <template #default="{ row }">
            {{ row.sleep_duration || '-' }}
          </template>
        </el-table-column>

        <el-table-column label="睡眠次数" width="100" align="center">
          <template #default="{ row }">
            {{ row.sleep_count || '-' }}
          </template>
        </el-table-column>

        <el-table-column prop="notes" label="备注" min-width="150" show-overflow-tooltip />

        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleView(row)">
              查看
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="loadRecords"
        @current-change="loadRecords"
        style="margin-top: 20px; justify-content: center"
      />
    </el-card>

    <!-- 详情对话框 -->
    <el-dialog v-model="detailVisible" title="记录详情" width="800px">
      <el-descriptions :column="2" border v-if="currentRecord">
        <el-descriptions-item label="宝宝">
          {{ currentRecord.baby_name }}
        </el-descriptions-item>
        <el-descriptions-item label="日期">
          {{ formatDate(currentRecord.record_date) }}
        </el-descriptions-item>

        <el-descriptions-item label="喂养次数">
          {{ currentRecord.feeding_count || 0 }} 次
        </el-descriptions-item>
        <el-descriptions-item label="总奶量">
          {{ currentRecord.feeding_records?.reduce((sum, r) => sum + (r.amount || 0), 0) || 0 }} ml
        </el-descriptions-item>

        <el-descriptions-item label="排便次数">
          {{ currentRecord.diaper_records?.filter(r => r.type === 'poop').length || 0 }} 次
        </el-descriptions-item>
        <el-descriptions-item label="排尿次数">
          {{ currentRecord.diaper_records?.filter(r => r.type === 'pee').length || 0 }} 次
        </el-descriptions-item>

        <el-descriptions-item label="睡眠总时长">
          {{ currentRecord.sleep_duration || 0 }} 分钟
        </el-descriptions-item>
        <el-descriptions-item label="睡眠次数">
          {{ currentRecord.sleep_count || 0 }} 次
        </el-descriptions-item>

        <el-descriptions-item label="备注" :span="2">
          {{ currentRecord.notes || '无' }}
        </el-descriptions-item>
      </el-descriptions>

      <!-- 喂养记录详情 -->
      <div v-if="currentRecord?.feeding_records?.length" style="margin-top: 20px">
        <h4>喂养记录</h4>
        <el-table :data="currentRecord.feeding_records" size="small" border>
          <el-table-column prop="type" label="类型" width="100">
            <template #default="{ row }">
              {{ row.type === 'breast' ? '母乳' : '配方奶' }}
            </template>
          </el-table-column>
          <el-table-column prop="amount" label="奶量(ml)" width="120" />
          <el-table-column prop="duration" label="时长(分钟)" width="120" />
          <el-table-column prop="time" label="时间" />
        </el-table>
      </div>

      <!-- 睡眠记录详情 -->
      <div v-if="currentRecord?.sleep_records?.length" style="margin-top: 20px">
        <h4>睡眠记录</h4>
        <el-table :data="currentRecord.sleep_records" size="small" border>
          <el-table-column prop="start_time" label="开始时间" width="180" />
          <el-table-column prop="end_time" label="结束时间" width="180" />
          <el-table-column prop="duration" label="时长(分钟)" width="120" />
          <el-table-column prop="type" label="类型" width="100">
            <template #default="{ row }">
              {{ row.type === 'day' ? '白天' : '夜晚' }}
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getRecordsAPI } from '../api/record'
import { getBabiesAPI } from '../api/baby'
import { ElMessage } from 'element-plus'

const loading = ref(false)
const records = ref([])
const babies = ref([])
const detailVisible = ref(false)
const currentRecord = ref(null)

const filter = ref({
  baby_id: null,
  dateRange: null
})

const pagination = ref({
  page: 1,
  pageSize: 20,
  total: 0
})

const loadBabies = async () => {
  try {
    const response = await getBabiesAPI()
    if (response.success) {
      babies.value = response.data
    }
  } catch (error) {
    console.error('加载宝宝列表失败:', error)
  }
}

const loadRecords = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.value.page,
      pageSize: pagination.value.pageSize
    }

    if (filter.value.baby_id) {
      params.baby_id = filter.value.baby_id
    }

    if (filter.value.dateRange && filter.value.dateRange.length === 2) {
      params.start_date = filter.value.dateRange[0]
      params.end_date = filter.value.dateRange[1]
    }

    const response = await getRecordsAPI(params)
    if (response.success) {
      records.value = response.data.records
      pagination.value.total = response.data.total
    }
  } catch (error) {
    console.error('加载记录失败:', error)
  } finally {
    loading.value = false
  }
}

const handleReset = () => {
  filter.value = {
    baby_id: null,
    dateRange: null
  }
  pagination.value.page = 1
  loadRecords()
}

const handleAdd = () => {
  ElMessage.info('添加记录功能暂未实现')
}

const handleView = (row) => {
  currentRecord.value = row
  detailVisible.value = true
}

const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

onMounted(() => {
  loadBabies()
  loadRecords()
})
</script>

<style scoped>
.records {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.filter-form {
  margin-bottom: 20px;
  padding: 20px;
  background: #f5f7fa;
  border-radius: 4px;
}
</style>
