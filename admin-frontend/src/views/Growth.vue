<template>
  <div class="growth">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>成长数据</span>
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
            <el-select v-model="filter.baby_id" placeholder="全部" clearable style="width: 150px" @change="loadGrowthData">
              <el-option
                v-for="baby in babies"
                :key="baby.id"
                :label="baby.name"
                :value="baby.id"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="测量类型">
            <el-select v-model="filter.type" placeholder="全部" clearable style="width: 120px" @change="loadGrowthData">
              <el-option label="身高" value="height" />
              <el-option label="体重" value="weight" />
              <el-option label="头围" value="head_circumference" />
            </el-select>
          </el-form-item>
        </el-form>
      </div>

      <el-table :data="growthData" stripe v-loading="loading" border>
        <el-table-column prop="baby_name" label="宝宝" width="100" fixed="left" />
        <el-table-column prop="record_date" label="测量日期" width="120" fixed="left">
          <template #default="{ row }">
            {{ formatDate(row.record_date) }}
          </template>
        </el-table-column>

        <el-table-column prop="height" label="身高(cm)" width="100" align="center">
          <template #default="{ row }">
            {{ row.height || '-' }}
          </template>
        </el-table-column>

        <el-table-column prop="weight" label="体重(kg)" width="100" align="center">
          <template #default="{ row }">
            {{ row.weight || '-' }}
          </template>
        </el-table-column>

        <el-table-column prop="head_circumference" label="头围(cm)" width="100" align="center">
          <template #default="{ row }">
            {{ row.head_circumference || '-' }}
          </template>
        </el-table-column>

        <el-table-column prop="age_in_months" label="实际月龄" width="100" align="center">
          <template #default="{ row }">
            {{ row.age_in_months }}个月
          </template>
        </el-table-column>

        <el-table-column prop="corrected_age_in_months" label="校正月龄" width="100" align="center">
          <template #default="{ row }">
            {{ row.corrected_age_in_months || '-' }}
          </template>
        </el-table-column>

        <el-table-column prop="notes" label="备注" min-width="150" show-overflow-tooltip />

        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button type="danger" size="small" @click="handleDelete(row)">
              删除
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
        @size-change="loadGrowthData"
        @current-change="loadGrowthData"
        style="margin-top: 20px; justify-content: center"
      />
    </el-card>

    <!-- 添加/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑成长记录' : '添加成长记录'"
      width="600px"
    >
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="宝宝" prop="baby_id">
          <el-select v-model="form.baby_id" placeholder="请选择宝宝" style="width: 100%" :disabled="isEdit">
            <el-option
              v-for="baby in babies"
              :key="baby.id"
              :label="baby.name"
              :value="baby.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="测量日期" prop="record_date">
          <el-date-picker
            v-model="form.record_date"
            type="date"
            placeholder="选择测量日期"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="身高(cm)" prop="height">
          <el-input-number
            v-model="form.height"
            :min="30"
            :max="150"
            :precision="1"
            :step="0.1"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="体重(kg)" prop="weight">
          <el-input-number
            v-model="form.weight"
            :min="1"
            :max="50"
            :precision="2"
            :step="0.01"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="头围(cm)" prop="head_circumference">
          <el-input-number
            v-model="form.head_circumference"
            :min="20"
            :max="60"
            :precision="1"
            :step="0.1"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="备注">
          <el-input
            v-model="form.notes"
            type="textarea"
            :rows="3"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getGrowthListAPI, addGrowthAPI, updateGrowthAPI, deleteGrowthAPI } from '../api/growth'
import { getBabiesAPI } from '../api/baby'
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(false)
const growthData = ref([])
const babies = ref([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const formRef = ref()

const filter = ref({
  baby_id: null,
  type: null
})

const pagination = ref({
  page: 1,
  pageSize: 20,
  total: 0
})

const form = ref({
  id: null,
  baby_id: null,
  record_date: '',
  height: null,
  weight: null,
  head_circumference: null,
  notes: ''
})

const rules = {
  baby_id: [
    { required: true, message: '请选择宝宝', trigger: 'change' }
  ],
  record_date: [
    { required: true, message: '请选择测量日期', trigger: 'change' }
  ],
  height: [
    { required: true, message: '请输入身高', trigger: 'blur' }
  ],
  weight: [
    { required: true, message: '请输入体重', trigger: 'blur' }
  ]
}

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

const loadGrowthData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.value.page,
      pageSize: pagination.value.pageSize
    }

    if (filter.value.baby_id) {
      params.baby_id = filter.value.baby_id
    }

    if (filter.value.type) {
      params.type = filter.value.type
    }

    const response = await getGrowthListAPI(params)
    if (response.success) {
      growthData.value = response.data.records
      pagination.value.total = response.data.total
    }
  } catch (error) {
    console.error('加载成长数据失败:', error)
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  isEdit.value = false
  form.value = {
    id: null,
    baby_id: null,
    record_date: '',
    height: null,
    weight: null,
    head_circumference: null,
    notes: ''
  }
  dialogVisible.value = true
}

const handleEdit = (row) => {
  isEdit.value = true
  form.value = {
    id: row.id,
    baby_id: row.baby_id,
    record_date: row.record_date,
    height: row.height,
    weight: row.weight,
    head_circumference: row.head_circumference,
    notes: row.notes
  }
  dialogVisible.value = true
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这条成长记录吗?',
      '警告',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const response = await deleteGrowthAPI(row.id)
    if (response.success) {
      ElMessage.success('删除成功')
      loadGrowthData()
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
    }
  }
}

const handleSubmit = async () => {
  try {
    await formRef.value.validate()
    submitting.value = true

    const data = {
      baby_id: form.value.baby_id,
      record_date: form.value.record_date,
      height: form.value.height,
      weight: form.value.weight,
      head_circumference: form.value.head_circumference,
      notes: form.value.notes
    }

    const response = isEdit.value
      ? await updateGrowthAPI(form.value.id, data)
      : await addGrowthAPI(data)

    if (response.success) {
      ElMessage.success(isEdit.value ? '更新成功' : '添加成功')
      dialogVisible.value = false
      loadGrowthData()
    }
  } catch (error) {
    console.error('提交失败:', error)
  } finally {
    submitting.value = false
  }
}

const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

onMounted(() => {
  loadBabies()
  loadGrowthData()
})
</script>

<style scoped>
.growth {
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
