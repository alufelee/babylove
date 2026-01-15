<template>
  <div class="dashboard">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #409eff">
              <el-icon :size="30"><User /></el-icon>
            </div>
            <div class="stat-info">
              <p class="stat-label">宝宝总数</p>
              <p class="stat-value">{{ stats.totalBabies || 0 }}</p>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #67c23a">
              <el-icon :size="30"><Document /></el-icon>
            </div>
            <div class="stat-info">
              <p class="stat-label">总记录天数</p>
              <p class="stat-value">{{ stats.totalRecords || 0 }}</p>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #e6a23c">
              <el-icon :size="30"><TrendCharts /></el-icon>
            </div>
            <div class="stat-info">
              <p class="stat-label">成长记录数</p>
              <p class="stat-value">{{ stats.totalGrowth || 0 }}</p>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #f56c6c">
              <el-icon :size="30"><Calendar /></el-icon>
            </div>
            <div class="stat-info">
              <p class="stat-label">今日记录</p>
              <p class="stat-value">{{ stats.todayRecords || 0 }}</p>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>最近添加的宝宝</span>
            </div>
          </template>
          <el-table :data="stats.recentBabies" stripe>
            <el-table-column prop="name" label="姓名" />
            <el-table-column prop="gender" label="性别" width="80">
              <template #default="{ row }">
                {{ row.gender === 'male' ? '男' : '女' }}
              </template>
            </el-table-column>
            <el-table-column prop="age_in_months" label="月龄" width="80">
              <template #default="{ row }">
                {{ row.age_in_months }}个月
              </template>
            </el-table-column>
            <el-table-column prop="created_at" label="创建时间">
              <template #default="{ row }">
                {{ formatDate(row.created_at) }}
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>最近记录</span>
            </div>
          </template>
          <el-table :data="stats.recentRecords" stripe>
            <el-table-column prop="baby_name" label="宝宝" />
            <el-table-column prop="record_date" label="日期" width="120">
              <template #default="{ row }">
                {{ formatDate(row.record_date) }}
              </template>
            </el-table-column>
            <el-table-column prop="feeding_count" label="喂养" width="60" />
            <el-table-column prop="diaper_count" label="换尿布" width="80" />
            <el-table-column prop="sleep_duration" label="睡眠时长" width="100">
              <template #default="{ row }">
                {{ row.sleep_duration }}分钟
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getStatsAPI } from '../api/dashboard'

const stats = ref({
  totalBabies: 0,
  totalRecords: 0,
  totalGrowth: 0,
  todayRecords: 0,
  recentBabies: [],
  recentRecords: []
})

const loadStats = async () => {
  try {
    const response = await getStatsAPI()
    if (response.success) {
      stats.value = response.data
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

onMounted(() => {
  loadStats()
})
</script>

<style scoped>
.dashboard {
  padding: 20px;
}

.stat-card {
  margin-bottom: 20px;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.stat-info {
  flex: 1;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin: 0 0 8px 0;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  margin: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
