<template>
  <div class="doctor-customer">
    <div class="search-bar">
      <el-form :inline="true" :model="searchParam">
        <el-form-item label="所属医院">
          <el-select v-model="searchParam.hospitalId" placeholder="请选择医院" clearable filterable @change="onHospitalChange">
            <el-option v-for="h in hospitalOptions" :key="h.id" :label="h.name" :value="h.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="所属科室">
          <el-select v-model="searchParam.deptId" placeholder="请选择科室" clearable filterable>
            <el-option v-for="d in filteredDepts" :key="d.id" :label="d.name" :value="d.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="医生姓名">
          <el-input v-model="searchParam.name" placeholder="请输入医生姓名" clearable />
        </el-form-item>
        <el-form-item label="职称">
          <el-select v-model="searchParam.title" placeholder="请选择职称" clearable>
            <el-option v-for="t in titleOptions" :key="t.value" :label="t.label" :value="t.value" />
          </el-select>
        </el-form-item>
      </el-form>
    </div>

    <div class="action-bar">
      <el-button type="primary" @click="openDialog('add')">新增医生</el-button>
      <el-button @click="openTitleDialog">管理职称</el-button>
      <el-button @click="exportData">导出数据</el-button>
    </div>

    <div class="table-content">
      <el-table :data="tableData" style="width: 100%" empty-text="暂无数据">
        <el-table-column prop="code" label="工号" width="100" />
        <el-table-column prop="name" label="医生姓名" width="100" />
        <el-table-column prop="avatar" label="头像" width="70" align="center">
          <template #default="{ row }">
            <el-avatar :size="40" :src="row.avatar" />
          </template>
        </el-table-column>
        <el-table-column prop="hospitalName" label="所属医院" min-width="180" />
        <el-table-column prop="deptName" label="所属科室" width="120" />
        <el-table-column prop="titleName" label="职称" width="100" />
        <el-table-column prop="specialty" label="专业特长" min-width="200" show-overflow-tooltip />
        <el-table-column prop="phone" label="联系电话" width="120" />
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
    <DialogModal :visible.sync="dialogVisible" :title="dialogTitle" width="800px" @modal-close="closeDialog" @modal-confirm="confirm">
      <template #default>
        <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="医生姓名" prop="name">
                <el-input v-model="form.name" placeholder="请输入医生姓名" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="性别">
                <el-radio-group v-model="form.gender">
                  <el-radio label="male">男</el-radio>
                  <el-radio label="female">女</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="所属医院" prop="hospitalId">
                <el-select v-model="form.hospitalId" placeholder="请选择医院" @change="onFormHospitalChange">
                  <el-option v-for="h in hospitalOptions" :key="h.id" :label="h.name" :value="h.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="所属科室" prop="deptId">
                <el-select v-model="form.deptId" placeholder="请选择科室">
                  <el-option v-for="d in formFilteredDepts" :key="d.id" :label="d.name" :value="d.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="职称" prop="title">
                <el-select v-model="form.title" placeholder="请选择职称">
                  <el-option v-for="t in titleOptions" :key="t.value" :label="t.label" :value="t.value" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="工号">
                <el-input v-model="form.code" placeholder="请输入工号" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="联系电话" prop="phone">
                <el-input v-model="form.phone" placeholder="请输入联系电话" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="身份证号">
                <el-input v-model="form.idCard" placeholder="请输入身份证号" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="专业特长">
                <el-input v-model="form.specialty" type="textarea" :rows="2" placeholder="请输入专业特长" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="个人简介">
                <el-input v-model="form.bio" type="textarea" :rows="3" placeholder="请输入个人简介" clearable />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </template>
    </DialogModal>

    <!-- 详情弹窗 -->
    <DialogModal :visible.sync="detailDialogVisible" title="医生详情" width="800px" @modal-close="detailDialogVisible = false">
      <template #default>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="工号">{{ currentRow?.code }}</el-descriptions-item>
          <el-descriptions-item label="医生姓名">{{ currentRow?.name }}</el-descriptions-item>
          <el-descriptions-item label="性别">{{ currentRow?.gender === 'male' ? '男' : '女' }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ currentRow?.phone }}</el-descriptions-item>
          <el-descriptions-item label="所属医院">{{ currentRow?.hospitalName }}</el-descriptions-item>
          <el-descriptions-item label="所属科室">{{ currentRow?.deptName }}</el-descriptions-item>
          <el-descriptions-item label="职称">{{ currentRow?.titleName }}</el-descriptions-item>
          <el-descriptions-item label="身份证号">{{ currentRow?.idCard }}</el-descriptions-item>
          <el-descriptions-item label="专业特长" :span="2">{{ currentRow?.specialty }}</el-descriptions-item>
          <el-descriptions-item label="个人简介" :span="2">{{ currentRow?.bio }}</el-descriptions-item>
        </el-descriptions>
      </template>
    </DialogModal>

    <!-- 职称管理弹窗 -->
    <DialogModal :visible.sync="titleDialogVisible" title="管理医生职称" width="500px" @modal-close="titleDialogVisible = false">
      <template #default>
        <div class="category-manage">
          <div class="category-add">
            <el-input v-model="newTitleName" placeholder="请输入新职称名称" style="width: 200px" />
            <el-button type="primary" @click="addTitle">添加</el-button>
          </div>
          <el-table :data="titleOptions" style="width: 100%" max-height="350">
            <el-table-column prop="label" label="职称名称" />
            <el-table-column prop="value" label="编码" width="120" />
            <el-table-column label="操作" width="120" align="center">
              <template #default="{ row }">
                <el-button type="primary" link @click="editTitle(row)">编辑</el-button>
                <el-button type="danger" link @click="deleteTitle(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </template>
    </DialogModal>

    <!-- 职称编辑弹窗 -->
    <DialogModal :visible.sync="titleEditDialogVisible" title="编辑职称" width="400px" @modal-close="titleEditDialogVisible = false" @modal-confirm="saveTitleEdit">
      <template #default>
        <el-form label-width="80px">
          <el-form-item label="职称名称">
            <el-input v-model="editingTitle.label" placeholder="请输入职称名称" />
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
  hospitalId: '',
  deptId: '',
  name: '',
  title: '',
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

const deptOptions = ref([
  { id: 'DEPT001', name: '整形外科', hospitalId: 'H001' },
  { id: 'DEPT002', name: '皮肤科', hospitalId: 'H001' },
  { id: 'DEPT003', name: '整复外科', hospitalId: 'H002' },
  { id: 'DEPT004', name: '口腔颌面外科', hospitalId: 'H002' },
  { id: 'DEPT005', name: '美容外科', hospitalId: 'H003' },
  { id: 'DEPT006', name: '美容皮肤科', hospitalId: 'H003' },
  { id: 'DEPT007', name: '美容外科', hospitalId: 'H005' },
  { id: 'DEPT008', name: '神经内科', hospitalId: 'H004' },
]);

const filteredDepts = computed(() => {
  if (!searchParam.hospitalId) return deptOptions.value;
  return deptOptions.value.filter(d => d.hospitalId === searchParam.hospitalId);
});

const formFilteredDepts = computed(() => {
  if (!form.hospitalId) return deptOptions.value;
  return deptOptions.value.filter(d => d.hospitalId === form.hospitalId);
});

const titleOptions = ref([
  { label: '主任医师', value: 'chief' },
  { label: '副主任医师', value: 'deputy_chief' },
  { label: '主治医师', value: 'attending' },
  { label: '住院医师', value: 'resident' },
  { label: '教授', value: 'professor' },
  { label: '副教授', value: 'associate_professor' },
]);

interface Doctor {
  id: string;
  code: string;
  name: string;
  gender: string;
  hospitalId: string;
  hospitalName: string;
  deptId: string;
  deptName: string;
  title: string;
  titleName: string;
  specialty: string;
  phone: string;
  idCard: string;
  avatar: string;
  bio: string;
  createTime: string;
}

const tableData = ref<Doctor[]>([
  { id: 'DOC001', code: 'PUMCH001', name: '龙笑', gender: 'female', hospitalId: 'H001', hospitalName: '北京协和医院', deptId: 'DEPT001', deptName: '整形外科', title: 'chief', titleName: '主任医师', specialty: '面部轮廓整形、眼部整形、鼻部整形、乳房整形、脂肪移植', phone: '13800138001', idCard: '110101198001011234', avatar: 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png', bio: '医学博士，教授，博士生导师。从事整形外科临床工作20余年。', createTime: '2024-01-10' },
  { id: 'DOC002', code: 'PUMCH002', name: '刘跃华', gender: 'male', hospitalId: 'H001', hospitalName: '北京协和医院', deptId: 'DEPT002', deptName: '皮肤科', title: 'chief', titleName: '主任医师', specialty: '皮肤肿瘤、激光美容、注射微整、白癜风治疗', phone: '13800138002', idCard: '110101197505051234', avatar: 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png', bio: '教授，博士生导师。中华医学会皮肤科分会委员。', createTime: '2024-01-10' },
  { id: 'DOC003', code: '9H001', name: '李青峰', gender: 'male', hospitalId: 'H002', hospitalName: '上海第九人民医院', deptId: 'DEPT003', deptName: '整复外科', title: 'chief', titleName: '主任医师', specialty: '面部重建、鼻整形、乳房整形、烧伤修复', phone: '13900139001', idCard: '310101197201011234', avatar: 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png', bio: '国家杰出青年基金获得者，长江学者。', createTime: '2024-01-11' },
  { id: 'DOC004', code: '9H002', name: '沈国芳', gender: 'male', hospitalId: 'H002', hospitalName: '上海第九人民医院', deptId: 'DEPT004', deptName: '口腔颌面外科', title: 'deputy_chief', titleName: '副主任医师', specialty: '正颌外科、面部轮廓整形、颧骨下颌角整形', phone: '13900139002', idCard: '310101197808081234', avatar: 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png', bio: '医学博士，副教授。', createTime: '2024-01-11' },
  { id: 'DOC005', code: 'GZHM001', name: '高建华', gender: 'female', hospitalId: 'H003', hospitalName: '广州华美医疗美容医院', deptId: 'DEPT005', deptName: '美容外科', title: 'attending', titleName: '主治医师', specialty: '眼部整形、鼻部整形、胸部整形', phone: '13600136001', idCard: '440101198501011234', avatar: 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png', bio: '从事美容外科工作10余年。', createTime: '2024-01-12' },
  { id: 'DOC006', code: 'GZHM002', name: '李伟', gender: 'male', hospitalId: 'H003', hospitalName: '广州华美医疗美容医院', deptId: 'DEPT006', deptName: '美容皮肤科', title: 'deputy_chief', titleName: '副主任医师', specialty: '激光祛斑、嫩肤美白、面部年轻化', phone: '13600136002', idCard: '440101198203031234', avatar: 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png', bio: '中华医学会激光医学分会委员。', createTime: '2024-01-12' },
  { id: 'DOC007', code: 'HZML001', name: '王志刚', gender: 'male', hospitalId: 'H005', hospitalName: '杭州美莱医疗美容医院', deptId: 'DEPT007', deptName: '美容外科', title: 'attending', titleName: '主治医师', specialty: '眼部整形、鼻部整形、玻尿酸注射', phone: '13500135001', idCard: '330101198603031234', avatar: 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png', bio: '专注眼鼻整形多年。', createTime: '2024-01-13' },
  { id: 'DOC008', code: 'HX001', name: '刘不放', gender: 'male', hospitalId: 'H004', hospitalName: '成都华西医院', deptId: 'DEPT008', deptName: '神经内科', title: 'chief', titleName: '主任医师', specialty: '脑血管疾病、癫痫、帕金森病、神经免疫疾病', phone: '13800138008', idCard: '510101197003031234', avatar: 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png', bio: '教授，博士生导师。', createTime: '2024-01-14' },
]);

const dialogVisible = ref(false);
const detailDialogVisible = ref(false);
const titleDialogVisible = ref(false);
const titleEditDialogVisible = ref(false);
const dialogTitle = ref('新增医生');
const formRef = ref();
const currentRow = ref<Doctor>();

const newTitleName = ref('');
const editingTitle = reactive({ value: '', label: '' });

const form = reactive({
  name: '',
  gender: 'male',
  hospitalId: '',
  deptId: '',
  title: '',
  code: '',
  phone: '',
  idCard: '',
  specialty: '',
  bio: '',
});

const rules = reactive({
  name: [{ required: true, message: '请输入医生姓名', trigger: 'blur' }],
  hospitalId: [{ required: true, message: '请选择所属医院', trigger: 'change' }],
  deptId: [{ required: true, message: '请选择所属科室', trigger: 'change' }],
  title: [{ required: true, message: '请选择职称', trigger: 'change' }],
  phone: [{ required: true, message: '请输入联系电话', trigger: 'blur' }],
});

const onHospitalChange = () => {
  searchParam.deptId = '';
};

const onFormHospitalChange = () => {
  form.deptId = '';
};

const openDialog = (type: string, row?: Doctor) => {
  if (type === 'add') {
    dialogTitle.value = '新增医生';
    resetForm();
  } else {
    dialogTitle.value = '编辑医生';
    Object.assign(form, {
      name: row?.name,
      gender: row?.gender,
      hospitalId: row?.hospitalId,
      deptId: row?.deptId,
      title: row?.title,
      code: row?.code,
      phone: row?.phone,
      idCard: row?.idCard,
      specialty: row?.specialty,
      bio: row?.bio,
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
      console.log('提交医生数据:', form);
      dialogVisible.value = false;
      resetForm();
    }
  });
};

const resetForm = () => {
  form.name = '';
  form.gender = 'male';
  form.hospitalId = '';
  form.deptId = '';
  form.title = '';
  form.code = '';
  form.phone = '';
  form.idCard = '';
  form.specialty = '';
  form.bio = '';
};

const viewDetail = (row: Doctor) => {
  currentRow.value = row;
  detailDialogVisible.value = true;
};

const deleteRow = (row: Doctor) => {
  console.log('删除医生:', row);
};

const exportData = () => {
  console.log('导出数据');
};

const openTitleDialog = () => {
  titleDialogVisible.value = true;
};

const addTitle = () => {
  if (!newTitleName.value) return;
  const value = newTitleName.value;
  titleOptions.value.push({ label: value, value });
  newTitleName.value = '';
};

const editTitle = (row: any) => {
  editingTitle.value = row.value;
  editingTitle.label = row.label;
  titleEditDialogVisible.value = true;
};

const saveTitleEdit = () => {
  const index = titleOptions.value.findIndex(t => t.value === editingTitle.value);
  if (index !== -1) {
    titleOptions.value[index].label = editingTitle.label;
  }
  titleEditDialogVisible.value = false;
};

const deleteTitle = (row: any) => {
  const index = titleOptions.value.findIndex(t => t.value === row.value);
  if (index !== -1) {
    titleOptions.value.splice(index, 1);
  }
};
</script>

<style lang="scss" scoped>
.doctor-customer {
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
