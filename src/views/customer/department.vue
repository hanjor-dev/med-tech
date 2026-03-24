<template>
  <div class="department-customer">
    <div class="search-bar">
      <el-form :inline="true" :model="searchParam">
        <el-form-item label="所属医院">
          <el-select v-model="searchParam.hospitalId" placeholder="请选择医院" clearable filterable>
            <el-option v-for="h in hospitalOptions" :key="h.id" :label="h.name" :value="h.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="科室名称">
          <el-input v-model="searchParam.name" placeholder="请输入科室名称" clearable />
        </el-form-item>
        <el-form-item label="科室分类">
          <el-select v-model="searchParam.categoryId" placeholder="请选择分类" clearable>
            <el-option v-for="c in categoryOptions" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
      </el-form>
    </div>

    <div class="action-bar">
      <el-button type="primary" @click="openDialog('add')">新增科室</el-button>
      <el-button @click="openCategoryDialog">管理分类</el-button>
      <el-button @click="exportData">导出数据</el-button>
    </div>

    <div class="table-content">
      <el-table :data="tableData" style="width: 100%" empty-text="暂无数据">
        <el-table-column prop="code" label="科室编码" width="140" />
        <el-table-column prop="name" label="科室名称" min-width="150" />
        <el-table-column prop="hospitalName" label="所属医院" min-width="200" />
        <el-table-column prop="categoryName" label="科室分类" width="120" />
        <el-table-column prop="manager" label="科室主任" width="100" />
        <el-table-column prop="phone" label="科室电话" width="120" />
        <el-table-column label="操作" width="180" align="center" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="openDialog('edit', row)">编辑</el-button>
            <el-button type="primary" link @click="viewDetail(row)">详情</el-button>
            <el-button type="danger" link @click="deleteRow(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 新增/编辑弹窗 -->
    <DialogModal :visible.sync="dialogVisible" :title="dialogTitle" width="600px" @modal-close="closeDialog" @modal-confirm="confirm">
      <template #default>
        <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="科室名称" prop="name">
                <el-input v-model="form.name" placeholder="请输入科室名称" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="科室分类" prop="categoryId">
                <el-select v-model="form.categoryId" placeholder="请选择分类">
                  <el-option v-for="c in categoryOptions" :key="c.id" :label="c.name" :value="c.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="所属医院" prop="hospitalId">
                <el-select v-model="form.hospitalId" placeholder="请选择医院">
                  <el-option v-for="h in hospitalOptions" :key="h.id" :label="h.name" :value="h.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="科室主任">
                <el-input v-model="form.manager" placeholder="请输入科室主任" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="科室电话">
                <el-input v-model="form.phone" placeholder="请输入科室电话" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="床位数">
                <el-input-number v-model="form.beds" :min="0" :precision="0" placeholder="请输入床位数" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="备注">
                <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="请输入备注" clearable />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </template>
    </DialogModal>

    <!-- 详情弹窗 -->
    <DialogModal :visible.sync="detailDialogVisible" title="科室详情" width="600px" @modal-close="detailDialogVisible = false">
      <template #default>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="科室编码">{{ currentRow?.code }}</el-descriptions-item>
          <el-descriptions-item label="科室名称">{{ currentRow?.name }}</el-descriptions-item>
          <el-descriptions-item label="所属医院">{{ currentRow?.hospitalName }}</el-descriptions-item>
          <el-descriptions-item label="科室分类">{{ currentRow?.categoryName }}</el-descriptions-item>
          <el-descriptions-item label="科室主任">{{ currentRow?.manager }}</el-descriptions-item>
          <el-descriptions-item label="科室电话">{{ currentRow?.phone }}</el-descriptions-item>
          <el-descriptions-item label="床位数">{{ currentRow?.beds }}</el-descriptions-item>
          <el-descriptions-item label="备注" :span="2">{{ currentRow?.remark }}</el-descriptions-item>
        </el-descriptions>
      </template>
    </DialogModal>

    <!-- 分类管理弹窗 -->
    <DialogModal :visible.sync="categoryDialogVisible" title="管理科室分类" width="500px" @modal-close="categoryDialogVisible = false">
      <template #default>
        <div class="category-manage">
          <div class="category-add">
            <el-input v-model="newCategoryName" placeholder="请输入新分类名称" style="width: 200px" />
            <el-button type="primary" @click="addCategory">添加</el-button>
          </div>
          <el-table :data="categoryOptions" style="width: 100%" max-height="350">
            <el-table-column prop="code" label="分类编码" width="120" />
            <el-table-column prop="name" label="分类名称" />
            <el-table-column label="操作" width="120" align="center">
              <template #default="{ row }">
                <el-button type="primary" link @click="editCategory(row)">编辑</el-button>
                <el-button type="danger" link @click="deleteCategory(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </template>
    </DialogModal>

    <!-- 分类编辑弹窗 -->
    <DialogModal :visible.sync="categoryEditDialogVisible" title="编辑分类" width="400px" @modal-close="categoryEditDialogVisible = false" @modal-confirm="saveCategoryEdit">
      <template #default>
        <el-form label-width="80px">
          <el-form-item label="分类名称">
            <el-input v-model="editingCategory.name" placeholder="请输入分类名称" />
          </el-form-item>
        </el-form>
      </template>
    </DialogModal>
  </div>
</template>

<script lang="ts" setup>
import { reactive, ref } from 'vue';
import DialogModal from '@/components/dialogModal.vue';

const searchParam = reactive({
  hospitalId: '',
  name: '',
  categoryId: '',
});

const hospitalOptions = ref([
  { id: 'H001', name: '北京协和医院' },
  { id: 'H002', name: '上海第九人民医院' },
  { id: 'H003', name: '广州华美医疗美容医院' },
  { id: 'H004', name: '成都华西医院' },
  { id: 'H005', name: '杭州美莱医疗美容医院' },
  { id: 'H006', name: '深圳鹏爱医疗美容医院' },
  { id: 'H007', name: '南京鼓楼医院' },
  { id: 'H008', name: '武汉五洲莱美整形医院' },
]);

const categoryOptions = ref([
  { id: 'DC001', code: 'DC001', name: '外科' },
  { id: 'DC002', code: 'DC002', name: '内科' },
  { id: 'DC003', code: 'DC003', name: '皮肤科' },
  { id: 'DC004', code: 'DC004', name: '整形外科' },
  { id: 'DC005', code: 'DC005', name: '口腔科' },
  { id: 'DC006', code: 'DC006', name: '眼科' },
  { id: 'DC007', code: 'DC007', name: '中医科' },
  { id: 'DC008', code: 'DC008', name: '美容科' },
  { id: 'DC009', code: 'DC009', name: '麻醉科' },
  { id: 'DC010', code: 'DC010', name: '其他' },
]);

interface Dept {
  id: string;
  code: string;
  name: string;
  hospitalId: string;
  hospitalName: string;
  categoryId: string;
  categoryName: string;
  manager: string;
  phone: string;
  beds: number;
  remark: string;
  createTime: string;
}

const tableData = ref<Dept[]>([
  { id: 'DEPT001', code: 'DEPT2024001', name: '整形外科', hospitalId: 'H001', hospitalName: '北京协和医院', categoryId: 'DC004', categoryName: '整形外科', manager: '龙笑', phone: '010-65296114', beds: 50, remark: '国家重点科室', createTime: '2024-01-05' },
  { id: 'DEPT002', code: 'DEPT2024002', name: '皮肤科', hospitalId: 'H001', hospitalName: '北京协和医院', categoryId: 'DC003', categoryName: '皮肤科', manager: '刘跃华', phone: '010-65296114', beds: 30, remark: '', createTime: '2024-01-05' },
  { id: 'DEPT003', code: 'DEPT2024003', name: '整复外科', hospitalId: 'H002', hospitalName: '上海第九人民医院', categoryId: 'DC004', categoryName: '整形外科', manager: '李青峰', phone: '021-23271699', beds: 80, remark: '国内整形权威', createTime: '2024-01-06' },
  { id: 'DEPT004', code: 'DEPT2024004', name: '口腔颌面外科', hospitalId: 'H002', hospitalName: '上海第九人民医院', categoryId: 'DC005', categoryName: '口腔科', manager: '沈国芳', phone: '021-23271699', beds: 40, remark: '', createTime: '2024-01-06' },
  { id: 'DEPT005', code: 'DEPT2024005', name: '美容外科', hospitalId: 'H003', hospitalName: '广州华美医疗美容医院', categoryId: 'DC008', categoryName: '美容科', manager: '高建华', phone: '020-38899999', beds: 20, remark: '', createTime: '2024-01-07' },
  { id: 'DEPT006', code: 'DEPT2024006', name: '美容皮肤科', hospitalId: 'H003', hospitalName: '广州华美医疗美容医院', categoryId: 'DC008', categoryName: '美容科', manager: '李伟', phone: '020-38899999', beds: 15, remark: '', createTime: '2024-01-07' },
  { id: 'DEPT007', code: 'DEPT2024007', name: '美容外科', hospitalId: 'H005', hospitalName: '杭州美莱医疗美容医院', categoryId: 'DC008', categoryName: '美容科', manager: '王志刚', phone: '0571-88223333', beds: 10, remark: '', createTime: '2024-01-08' },
  { id: 'DEPT008', code: 'DEPT2024008', name: '神经内科', hospitalId: 'H004', hospitalName: '成都华西医院', categoryId: 'DC002', categoryName: '内科', manager: '刘不放', phone: '028-85422114', beds: 60, remark: '', createTime: '2024-01-09' },
]);

const dialogVisible = ref(false);
const detailDialogVisible = ref(false);
const categoryDialogVisible = ref(false);
const categoryEditDialogVisible = ref(false);
const dialogTitle = ref('新增科室');
const formRef = ref();
const currentRow = ref<Dept>();

const newCategoryName = ref('');
const editingCategory = reactive({ id: '', name: '' });

const form = reactive({
  name: '',
  hospitalId: '',
  categoryId: '',
  manager: '',
  phone: '',
  beds: 0,
  remark: '',
});

const rules = reactive({
  name: [{ required: true, message: '请输入科室名称', trigger: 'blur' }],
  hospitalId: [{ required: true, message: '请选择所属医院', trigger: 'change' }],
  categoryId: [{ required: true, message: '请选择科室分类', trigger: 'change' }],
});

const openDialog = (type: string, row?: Dept) => {
  if (type === 'add') {
    dialogTitle.value = '新增科室';
    resetForm();
  } else {
    dialogTitle.value = '编辑科室';
    Object.assign(form, {
      name: row?.name,
      hospitalId: row?.hospitalId,
      categoryId: row?.categoryId,
      manager: row?.manager,
      phone: row?.phone,
      beds: row?.beds,
      remark: row?.remark,
    });
  }
  dialogVisible.value = true;
};

const closeDialog = () => {
  dialogVisible.value = false;
  resetForm();
};

const confirm = () => {
  formRef.value?.validate((valid: boolean) => {
    if (valid) {
      console.log('提交科室数据:', form);
      dialogVisible.value = false;
      resetForm();
    }
  });
};

const resetForm = () => {
  form.name = '';
  form.hospitalId = '';
  form.categoryId = '';
  form.manager = '';
  form.phone = '';
  form.beds = 0;
  form.remark = '';
};

const viewDetail = (row: Dept) => {
  currentRow.value = row;
  detailDialogVisible.value = true;
};

const deleteRow = (row: Dept) => {
  console.log('删除科室:', row);
};

const exportData = () => {
  console.log('导出数据');
};

const openCategoryDialog = () => {
  categoryDialogVisible.value = true;
};

const addCategory = () => {
  if (!newCategoryName.value) return;
  const newId = 'DC' + String(categoryOptions.value.length + 1).padStart(3, '0');
  categoryOptions.value.push({ id: newId, code: newId, name: newCategoryName.value });
  newCategoryName.value = '';
};

const editCategory = (row: any) => {
  editingCategory.id = row.id;
  editingCategory.name = row.name;
  categoryEditDialogVisible.value = true;
};

const saveCategoryEdit = () => {
  const index = categoryOptions.value.findIndex(c => c.id === editingCategory.id);
  if (index !== -1) {
    categoryOptions.value[index].name = editingCategory.name;
  }
  categoryEditDialogVisible.value = false;
};

const deleteCategory = (row: any) => {
  const index = categoryOptions.value.findIndex(c => c.id === row.id);
  if (index !== -1) {
    categoryOptions.value.splice(index, 1);
  }
};
</script>

<style lang="scss" scoped>
.department-customer {
  padding: 16px;
  .search-bar {
    margin-bottom: 16px;
  }
  .action-bar {
    margin-bottom: 16px;
  }
  .table-content {
    margin-bottom: 60px;
  }
}

.category-manage {
  .category-add {
    display: flex;
    gap: 12px;
    margin-bottom: 16px;
  }
}
</style>
