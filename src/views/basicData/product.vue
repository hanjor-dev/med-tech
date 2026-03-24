<template>
  <div class="product-management">
    <!-- 搜索区域 -->
    <div class="search-bar">
      <el-form :inline="true" :model="searchParam">
        <el-form-item label="产品名称">
          <el-input v-model="searchParam.name" placeholder="请输入产品名称" clearable />
        </el-form-item>
        <el-form-item label="产品分类">
          <el-select v-model="searchParam.categoryId" placeholder="请选择分类" clearable>
            <el-option v-for="c in categoryOptions" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="注册证">
          <el-select v-model="searchParam.certId" placeholder="请选择注册证" clearable filterable>
            <el-option v-for="c in certOptions" :key="c.id" :label="c.certNo" :value="c.id" />
          </el-select>
        </el-form-item>
      </el-form>
    </div>

    <!-- 操作按钮 -->
    <div class="action-bar">
      <el-button type="primary" @click="openDialog('add')">新增产品</el-button>
      <el-button @click="categoryDialogVisible = true">管理分类</el-button>
    </div>

    <!-- 表格 -->
    <div class="table-content">
      <el-table :data="tableData" style="width: 100%" empty-text="暂无数据">
        <el-table-column prop="code" label="产品编码" width="120" />
        <el-table-column prop="name" label="产品名称" min-width="180" />
        <el-table-column prop="categoryName" label="产品分类" width="120" />
        <el-table-column prop="spec" label="规格型号" width="150" />
        <el-table-column prop="unit" label="单位" width="80" />
        <el-table-column prop="manufacturer" label="生产厂家" min-width="150" />
        <el-table-column prop="certNo" label="注册证号" width="180" />
        <el-table-column label="操作" width="150" align="center" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="openDialog('edit', row)">编辑</el-button>
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 新增/编辑弹窗 -->
    <DialogModal :visible.sync="dialogVisible" :title="dialogTitle" :width="dialogWidth" @modal-close="close" @modal-confirm="confirm">
      <template #default>
        <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="产品名称" prop="name">
                <el-input v-model="form.name" placeholder="请输入产品名称" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="产品分类" prop="categoryId">
                <el-select v-model="form.categoryId" placeholder="请选择分类">
                  <el-option v-for="c in categoryOptions" :key="c.id" :label="c.name" :value="c.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="规格型号" prop="spec">
                <el-input v-model="form.spec" placeholder="请输入规格型号" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="注册证" prop="certId">
                <el-select v-model="form.certId" placeholder="请选择注册证" clearable filterable>
                  <el-option v-for="c in certOptions" :key="c.id" :label="c.name" :value="c.id">
                    <div class="cert-option">
                      <span>{{ c.certNo }}</span>
                      <span class="cert-name">{{ c.name }}</span>
                    </div>
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="单位" prop="unit">
                <el-select v-model="form.unit" placeholder="请选择单位">
                  <el-option v-for="u in unitOptions" :key="u" :label="u" :value="u" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="单价(元)" prop="price">
                <el-input-number v-model="form.price" :min="0" :precision="2" :step="100" placeholder="请输入单价" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="生产厂家">
                <el-input v-model="form.manufacturer" placeholder="请输入生产厂家" clearable />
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

    <!-- 分类管理弹窗 -->
    <DialogModal :visible.sync="categoryDialogVisible" title="管理分类" width="600px" @modal-close="categoryDialogVisible = false">
      <template #default>
        <div class="category-manage">
          <div class="category-add">
            <el-input v-model="newCategoryName" placeholder="请输入新分类名称" style="width: 200px" />
            <el-button type="primary" @click="addCategory">添加</el-button>
          </div>
          <el-table :data="categoryOptions" style="width: 100%" max-height="400">
            <el-table-column prop="code" label="分类编码" width="150" />
            <el-table-column prop="name" label="分类名称" />
            <el-table-column label="操作" width="150" align="center">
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
import { reactive, ref, computed } from 'vue';
import DialogModal from '@/components/dialogModal.vue';

const searchParam = reactive({
  name: '',
  categoryId: '',
  certId: '',
});

// 产品分类
const categoryOptions = ref([
  { id: 'CAT001', name: '注射类' },
  { id: 'CAT002', name: '耗材类' },
  { id: 'CAT003', name: '设备配件' },
  { id: 'CAT004', name: '敷料类' },
  { id: 'CAT005', name: '药品类' },
  { id: 'CAT006', name: '植入物' },
  { id: 'CAT007', name: '手术器械' },
  { id: 'CAT008', name: '检验试剂' },
  { id: 'CAT009', name: '口腔材料' },
  { id: 'CAT010', name: '其他' },
]);

// 注册证选项
const certOptions = ref([
  { id: 'RC001', certNo: '国械注进20243150012', name: '锁定型金属接骨板系统' },
  { id: 'RC002', certNo: '国械注进20243150013', name: '钛合金颈椎前路钢板' },
  { id: 'RC003', certNo: '国械注进20233150008', name: '自锁定中空螺钉系统' },
  { id: 'RC004', certNo: '国械注进20223150021', name: '脊柱后路钉棒系统' },
  { id: 'RC005', certNo: '国械注进20213150034', name: '髋关节假体(骨水泥型)' },
  { id: 'RC006', certNo: '国械注进20203150045', name: '可吸收止血挡板' },
  { id: 'RC007', certNo: '国械注进20223150056', name: '一次性使用皮肤缝合器' },
  { id: 'RC008', certNo: '国械注进20233150067', name: '膝关节假体(CR型)' },
]);

// 单位选项
const unitOptions = ['支', '盒', '瓶', '个', '套', '包', '袋', '片', '卷', '管', '对', '件', '组'];

// 表格数据
interface Product {
  id: string;
  code: string;
  name: string;
  categoryId: string;
  categoryName: string;
  spec: string;
  unit: string;
  price: number;
  manufacturer: string;
  certId: string;
  certNo: string;
  remark: string;
  createTime: string;
}

const tableData = ref<Product[]>([
  { id: 'P001', code: 'P202401001', name: '注射用玻尿酸', categoryId: 'CAT001', categoryName: '注射类', spec: '1ml/支', unit: '支', price: 2800, manufacturer: '华熙生物科技', certId: '', certNo: '-', remark: '', createTime: '2024-01-15' },
  { id: 'P002', code: 'P202401002', name: '光子嫩肤仪探头', categoryId: 'CAT003', categoryName: '设备配件', spec: '标准型', unit: '个', price: 1500, manufacturer: '奇致激光设备', certId: '', certNo: '-', remark: '', createTime: '2024-01-16' },
  { id: 'P003', code: 'P202401003', name: '胶原蛋白面膜', categoryId: 'CAT004', categoryName: '敷料类', spec: '5片/盒', unit: '盒', price: 198, manufacturer: '敷尔佳医疗', certId: '', certNo: '-', remark: '', createTime: '2024-01-17' },
  { id: 'P004', code: 'P202401004', name: '射频紧肤治疗头', categoryId: 'CAT003', categoryName: '设备配件', spec: '多功能型', unit: '个', price: 3200, manufacturer: '赛诺龙医疗设备', certId: '', certNo: '-', remark: '', createTime: '2024-01-18' },
  { id: 'P005', code: 'P202401005', name: '医用冷敷贴', categoryId: 'CAT004', categoryName: '敷料类', spec: '10片/盒', unit: '盒', price: 128, manufacturer: '可复美生物', certId: '', certNo: '-', remark: '', createTime: '2024-01-19' },
  { id: 'P006', code: 'P202401006', name: '肉毒素', categoryId: 'CAT005', categoryName: '药品类', spec: '100u/瓶', unit: '瓶', price: 1800, manufacturer: '艾尔建制药', certId: '', certNo: '-', remark: '', createTime: '2024-01-20' },
  { id: 'P007', code: 'P202401007', name: '超声刀探头', categoryId: 'CAT003', categoryName: '设备配件', spec: '面部专用', unit: '个', price: 4500, manufacturer: '美敦力医疗', certId: '', certNo: '-', remark: '', createTime: '2024-01-21' },
  { id: 'P008', code: 'P202401008', name: '水光针剂', categoryId: 'CAT001', categoryName: '注射类', spec: '5ml/支', unit: '支', price: 980, manufacturer: '菲洛嘉中国', certId: '', certNo: '-', remark: '', createTime: '2024-01-22' },
  { id: 'P009', code: 'P202402001', name: '锁定型金属接骨板', categoryId: 'CAT006', categoryName: '植入物', spec: '直型/6孔', unit: '块', price: 3800, manufacturer: '美国史赛克', certId: 'RC001', certNo: '国械注进20243150012', remark: '', createTime: '2024-02-01' },
  { id: 'P010', code: 'P202402002', name: '脊柱钛合金钢板', categoryId: 'CAT006', categoryName: '植入物', spec: 'CSLP-AN-50mm', unit: '块', price: 8500, manufacturer: '强生医疗', certId: 'RC002', certNo: '国械注进20243150013', remark: '', createTime: '2024-02-02' },
]);

// 弹窗相关
const dialogVisible = ref(false);
const dialogTitle = ref('新增产品');
const dialogWidth = ref('60%');
const formRef = ref();
const isEdit = ref(false);

// 分类管理弹窗
const categoryDialogVisible = ref(false);
const categoryEditDialogVisible = ref(false);
const newCategoryName = ref('');
const editingCategory = reactive({ id: '', name: '' });

const form = reactive({
  name: '',
  categoryId: '',
  spec: '',
  certId: '',
  unit: '',
  price: 0,
  manufacturer: '',
  remark: '',
});

const rules = reactive({
  name: [
    { required: true, message: '请输入产品名称', trigger: 'blur' },
  ],
  categoryId: [
    { required: true, message: '请选择产品分类', trigger: 'change' },
  ],
  spec: [
    { required: true, message: '请输入规格型号', trigger: 'blur' },
  ],
  unit: [
    { required: true, message: '请选择单位', trigger: 'change' },
  ],
  price: [
    { required: true, message: '请输入单价', trigger: 'blur' },
  ],
});

const openDialog = (type: string, row?: Product) => {
  if (type === 'add') {
    isEdit.value = false;
    dialogTitle.value = '新增产品';
    resetForm();
  } else {
    isEdit.value = true;
    dialogTitle.value = '编辑产品';
    Object.assign(form, {
      name: row?.name,
      categoryId: row?.categoryId,
      spec: row?.spec,
      certId: row?.certId,
      unit: row?.unit,
      price: row?.price,
      manufacturer: row?.manufacturer,
      remark: row?.remark,
    });
  }
  dialogVisible.value = true;
};

const handleDelete = (row: Product) => {
  console.log('删除:', row);
};

const close = () => {
  dialogVisible.value = false;
  resetForm();
};

const confirm = () => {
  formRef.value?.validate((valid: boolean) => {
    if (valid) {
      console.log('提交表单数据:', form);
      dialogVisible.value = false;
      resetForm();
    }
  });
};

const resetForm = () => {
  form.name = '';
  form.categoryId = '';
  form.spec = '';
  form.certId = '';
  form.unit = '';
  form.price = 0;
  form.manufacturer = '';
  form.remark = '';
};

// 分类管理方法
const addCategory = () => {
  if (!newCategoryName.value) return;
  const newId = 'CAT' + String(categoryOptions.value.length + 1).padStart(3, '0');
  categoryOptions.value.push({
    id: newId,
    code: newId,
    name: newCategoryName.value,
  });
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
.product-management {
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

.cert-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
  .cert-name {
    color: #999;
    font-size: 12px;
    margin-left: 8px;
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
