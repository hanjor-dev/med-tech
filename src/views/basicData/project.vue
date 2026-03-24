<template>
  <div class="project-management">
    <!-- 搜索区域 -->
    <div class="search-bar">
      <el-form :inline="true" :model="searchParam">
        <el-form-item label="部位名称">
          <el-input v-model="searchParam.partName" placeholder="请输入部位名称" clearable @input="onPartSearch" />
        </el-form-item>
      </el-form>
      <el-button type="primary" @click="handleAdd({ level: undefined })">新增部位</el-button>
    </div>

    <!-- 树形表格 -->
    <div class="tree-content">
      <el-table :data="treeData" style="width: 100%" row-key="id" :tree-props="{ children: 'children', hasChildren: 'hasChildren' }" default-expand-all>
        <el-table-column prop="name" label="名称" width="200" />
        <el-table-column prop="code" label="编码" width="150" />
        <el-table-column prop="duration" label="时长(小时)" width="120" align="center">
          <template #default="{ row }">
            {{ row.duration !== undefined ? row.duration.toFixed(1) + 'h' : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="statusName" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 'enabled' ? 'success' : 'info'" size="small">
              {{ row.statusName }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" />
        <el-table-column label="操作" align="center" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleAdd(row)">{{ row.level === 0 ? '新增重建项目' : row.level === 1 ? '新增项目' : '编辑' }}</el-button>
            <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 新增/编辑弹窗 -->
    <DialogModal :visible.sync="dialogVisible" :title="dialogTitle" :width="dialogWidth" @modal-close="close" @modal-confirm="confirm">
      <template #default>
        <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
          <!-- 一级：部位 -->
          <el-row v-if="currentLevel === 0" :gutter="20">
            <el-col :span="24">
              <el-form-item label="部位名称" prop="name">
                <el-input v-model="form.name" placeholder="请输入部位名称" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="部位编码" prop="code">
                <el-input v-model="form.code" placeholder="请输入部位编码" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="部位图像位置" prop="imageLocation">
                <div class="image-location-field">
                  <el-button type="primary" plain @click="openImagePicker">点击选取区域</el-button>
                  <el-button v-if="form.imageLocation" type="danger" plain link @click="form.imageLocation = ''">清除</el-button>
                  <span v-if="form.imageLocation" class="location-tip">已选区域</span>
                </div>
              </el-form-item>
            </el-col>
          </el-row>

          <!-- 二级：重建项目 -->
          <el-row v-if="currentLevel === 1" :gutter="20">
            <el-col :span="24">
              <el-form-item label="所属部位" prop="partId">
                <el-select v-model="form.partId" placeholder="请选择部位" clearable>
                  <el-option v-for="p in partOptions" :key="p.id" :label="p.name" :value="p.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="重建项目名称" prop="name">
                <el-input v-model="form.name" placeholder="请输入重建项目名称" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="项目编码" prop="code">
                <el-input v-model="form.code" placeholder="请输入项目编码" clearable />
              </el-form-item>
            </el-col>
          </el-row>

          <!-- 三级：项目 -->
          <el-row v-if="currentLevel === 2" :gutter="20">
            <el-col :span="24">
              <el-form-item label="所属部位" prop="partId">
                <el-select v-model="form.partId" placeholder="请选择部位" clearable @change="onPartChange">
                  <el-option v-for="p in partOptions" :key="p.id" :label="p.name" :value="p.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="重建项目" prop="rebuildId">
                <el-select v-model="form.rebuildId" placeholder="请选择重建项目" clearable>
                  <el-option v-for="r in filteredRebuildOptions" :key="r.id" :label="r.name" :value="r.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="项目名称" prop="name">
                <el-input v-model="form.name" placeholder="请输入项目名称" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="时长(小时)" prop="duration">
                <el-input-number v-model="form.duration" :min="0" :precision="1" :step="0.5" placeholder="请输入时长" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="状态" prop="status">
                <el-select v-model="form.status" placeholder="请选择状态">
                  <el-option label="启用" value="enabled" />
                  <el-option label="禁用" value="disabled" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="备注" prop="remark">
                <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="请输入备注" clearable />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </template>
    </DialogModal>

    <!-- 图像区域选择器 -->
    <ImageAreaPicker
      v-model="imagePickerVisible"
      :image-src="humanbodyImg"
      :initial-rect="form.imageLocation"
      @confirm="onImageAreaConfirm"
    />
  </div>
</template>

<script lang="ts" setup>
import { reactive, ref, computed } from 'vue';
import DialogModal from '@/components/dialogModal.vue';
import ImageAreaPicker from '@/components/imageAreaPicker.vue';
import { stringifyPartImageLocation } from '@/utils/partImageLocation';
import humanbodyImg from '@/assets/image/humanbody.png';

const searchParam = reactive({
  partName: '',
});

// 部位选项
const partOptions = ref([
  { id: 'PART001', name: '头部' },
  { id: 'PART002', name: '面部' },
  { id: 'PART003', name: '眼部' },
  { id: 'PART004', name: '鼻部' },
  { id: 'PART005', name: '唇部' },
  { id: 'PART006', name: '颈部' },
  { id: 'PART007', name: '胸部' },
  { id: 'PART008', name: '腹部' },
  { id: 'PART009', name: '腰部' },
  { id: 'PART010', name: '臀部' },
  { id: 'PART011', name: '手臂' },
  { id: 'PART012', name: '手部' },
  { id: 'PART013', name: '腿部' },
  { id: 'PART014', name: '足部' },
]);

// 重建项目数据
const rebuildOptions = ref([
  { id: 'R001', name: '面部埋线提升', partId: 'PART002' },
  { id: 'R002', name: '颧骨缩小术', partId: 'PART002' },
  { id: 'R003', name: '下颌角整形', partId: 'PART002' },
  { id: 'R004', name: '全脸脂肪填充', partId: 'PART002' },
  { id: 'R005', name: '双眼皮修复', partId: 'PART003' },
  { id: 'R006', name: '眼袋祛除术', partId: 'PART003' },
  { id: 'R007', name: '开眼角', partId: 'PART003' },
  { id: 'R008', name: '上睑下垂矫正', partId: 'PART003' },
  { id: 'R009', name: '假体鼻综合', partId: 'PART004' },
  { id: 'R010', name: '鼻翼缩小', partId: 'PART004' },
  { id: 'R011', name: '鼻尖塑形', partId: 'PART004' },
  { id: 'R012', name: '注射丰唇', partId: 'PART005' },
  { id: 'R013', name: '厚唇改薄', partId: 'PART005' },
  { id: 'R014', name: '颈部拉皮', partId: 'PART006' },
  { id: 'R015', name: '假体隆胸', partId: 'PART007' },
  { id: 'R016', name: '自体脂肪隆胸', partId: 'PART007' },
  { id: 'R017', name: '巨乳缩小', partId: 'PART007' },
  { id: 'R018', name: '腹壁成形', partId: 'PART008' },
  { id: 'R019', name: '腹部抽脂', partId: 'PART008' },
  { id: 'R020', name: '腰腹环吸', partId: 'PART009' },
  { id: 'R021', name: '臀部填充', partId: 'PART010' },
  { id: 'R022', name: '臀部抽脂', partId: 'PART010' },
  { id: 'R023', name: '手臂抽脂', partId: 'PART011' },
  { id: 'R024', name: '大腿环吸', partId: 'PART013' },
  { id: 'R025', name: '小腿抽脂', partId: 'PART013' },
]);

// 模拟完整树形数据
interface TreeNode {
  id: string;
  level: number;
  name: string;
  code?: string;
  partId?: string;
  rebuildId?: string;
  duration?: number;
  status?: string;
  statusName?: string;
  remark?: string;
  createTime?: string;
  children?: TreeNode[];
}

const mockTreeData: TreeNode[] = [
  // 面部
  {
    id: 'PART002', level: 0, name: '面部', code: 'FACE', status: 'enabled', statusName: '启用', createTime: '2024-01-01',
    children: [
      { id: 'R001', level: 1, name: '面部埋线提升', code: 'FACE-LIFT', partId: 'PART002', createTime: '2024-01-02',
        children: [
          { id: 'PR001', level: 2, name: 'V线埋线提升', code: 'V-LIFT', partId: 'PART002', rebuildId: 'R001', duration: 1.5, status: 'enabled', statusName: '启用', remark: 'V型线材，适合轻度下垂', createTime: '2024-01-10' },
          { id: 'PR002', level: 2, name: '平滑线埋线提升', code: 'SMOOTH', partId: 'PART002', rebuildId: 'R001', duration: 1.0, status: 'enabled', statusName: '启用', remark: '平滑线材，整体紧致', createTime: '2024-01-11' },
          { id: 'PR003', level: 2, name: '铃铛线提升', code: 'CONE', partId: 'PART002', rebuildId: 'R001', duration: 2.0, status: 'enabled', statusName: '启用', remark: '铃铛线材，提拉效果更强', createTime: '2024-01-12' },
        ]
      },
      { id: 'R002', level: 1, name: '颧骨缩小术', code: 'ZYGOMA', partId: 'PART002', createTime: '2024-01-03',
        children: [
          { id: 'PR004', level: 2, name: '颧骨内推术', code: 'ZY-INSIDE', partId: 'PART002', rebuildId: 'R002', duration: 180, status: 'enabled', statusName: '启用', remark: 'L型截骨内推', createTime: '2024-01-13' },
          { id: 'PR005', level: 2, name: '颧骨磨削术', code: 'ZY-GRIND', partId: 'PART002', rebuildId: 'R002', duration: 2.0, status: 'enabled', statusName: '启用', remark: '磨骨降低高度', createTime: '2024-01-14' },
        ]
      },
      { id: 'R003', level: 1, name: '下颌角整形', code: 'RAMUS', partId: 'PART002', createTime: '2024-01-04',
        children: [
          { id: 'PR006', level: 2, name: '下颌角截骨术', code: 'RAMUS-OST', partId: 'PART002', rebuildId: 'R003', duration: 180, status: 'enabled', statusName: '启用', remark: '长曲线截骨', createTime: '2024-01-15' },
        ]
      },
      { id: 'R004', level: 1, name: '全脸脂肪填充', code: 'FAT-FACE', partId: 'PART002', createTime: '2024-01-05',
        children: [
          { id: 'PR007', level: 2, name: '纳米脂肪填充', code: 'NANO-FAT', partId: 'PART002', rebuildId: 'R004', duration: 2.0, status: 'enabled', statusName: '启用', remark: '纳米级脂肪细胞', createTime: '2024-01-16' },
          { id: 'PR008', level: 2, name: '脂肪胶填充', code: 'SVF-GEL', partId: 'PART002', rebuildId: 'R004', duration: 150, status: 'enabled', statusName: '启用', remark: '高浓度脂肪胶', createTime: '2024-01-17' },
        ]
      },
    ]
  },
  // 眼部
  {
    id: 'PART003', level: 0, name: '眼部', code: 'EYE', status: 'enabled', statusName: '启用', createTime: '2024-01-01',
    children: [
      { id: 'R005', level: 1, name: '双眼皮修复', code: 'EYE-REPAIR', partId: 'PART003', createTime: '2024-01-06',
        children: [
          { id: 'PR009', level: 2, name: '埋线双眼皮修复', code: 'BURIAL-REP', partId: 'PART003', rebuildId: 'R005', duration: 1.0, status: 'enabled', statusName: '启用', remark: '修复埋线后不对称', createTime: '2024-01-18' },
          { id: 'PR010', level: 2, name: '切开双眼皮修复', code: 'INCISION-REP', partId: 'PART003', rebuildId: 'R005', duration: 1.5, status: 'enabled', statusName: '启用', remark: '修复切开术后肉条感', createTime: '2024-01-19' },
        ]
      },
      { id: 'R006', level: 1, name: '眼袋祛除术', code: 'BAG-REMOVE', partId: 'PART003', createTime: '2024-01-07',
        children: [
          { id: 'PR011', level: 2, name: '内切眼袋术', code: 'BAG-INSIDE', partId: 'PART003', rebuildId: 'R006', duration: 30, status: 'enabled', statusName: '启用', remark: '结膜入路，无痕', createTime: '2024-01-20' },
          { id: 'PR012', level: 2, name: '外切眼袋术', code: 'BAG-OUTSIDE', partId: 'PART003', rebuildId: 'R006', duration: 1.0, status: 'enabled', statusName: '启用', remark: '皮肤入路，去皮去脂', createTime: '2024-01-21' },
          { id: 'PR013', level: 2, name: '眶隔释放术', code: 'ORBIT-RELEASE', partId: 'PART003', rebuildId: 'R006', duration: 1.5, status: 'enabled', statusName: '启用', remark: '泪沟填充+眼袋去除', createTime: '2024-01-22' },
        ]
      },
      { id: 'R007', level: 1, name: '开眼角', code: 'CANTUS', partId: 'PART003', createTime: '2024-01-08',
        children: [
          { id: 'PR014', level: 2, name: '开内眼角', code: 'CANT-INSIDE', partId: 'PART003', rebuildId: 'R007', duration: 45, status: 'enabled', statusName: '启用', remark: 'Z字改型法', createTime: '2024-01-23' },
          { id: 'PR015', level: 2, name: '开外眼角', code: 'CANT-OUTSIDE', partId: 'PART003', rebuildId: 'R007', duration: 45, status: 'enabled', statusName: '启用', remark: '外眼角切开延长', createTime: '2024-01-24' },
        ]
      },
    ]
  },
  // 鼻部
  {
    id: 'PART004', level: 0, name: '鼻部', code: 'NOSE', status: 'enabled', statusName: '启用', createTime: '2024-01-01',
    children: [
      { id: 'R009', level: 1, name: '假体鼻综合', code: 'NOSE-SYNTH', partId: 'PART004', createTime: '2024-01-09',
        children: [
          { id: 'PR016', level: 2, name: '硅胶鼻综合', code: 'NOSE-SIL', partId: 'PART004', rebuildId: 'R009', duration: 2.0, status: 'enabled', statusName: '启用', remark: 'L型/柳叶型硅胶', createTime: '2024-01-25' },
          { id: 'PR017', level: 2, name: '膨体鼻综合', code: 'NOSE-GORE', partId: 'PART004', rebuildId: 'R009', duration: 150, status: 'enabled', statusName: '启用', remark: '膨体+耳软骨', createTime: '2024-01-26' },
          { id: 'PR018', level: 2, name: '肋软骨鼻综合', code: 'NOSE-RIB', partId: 'PART004', rebuildId: 'R009', duration: 180, status: 'enabled', statusName: '启用', remark: '全肋/半肋软骨', createTime: '2024-01-27' },
        ]
      },
      { id: 'R010', level: 1, name: '鼻翼缩小', code: 'ALAR-NARROW', partId: 'PART004', createTime: '2024-01-10',
        children: [
          { id: 'PR019', level: 2, name: '内切鼻翼缩小', code: 'ALAR-INSIDE', partId: 'PART004', rebuildId: 'R010', duration: 45, status: 'enabled', statusName: '启用', remark: '鼻孔内切口', createTime: '2024-01-28' },
          { id: 'PR020', level: 2, name: '外切鼻翼缩小', code: 'ALAR-OUTSIDE', partId: 'PART004', rebuildId: 'R010', duration: 1.0, status: 'enabled', statusName: '启用', remark: '鼻翼外侧切口', createTime: '2024-01-29' },
        ]
      },
      { id: 'R011', level: 1, name: '鼻尖塑形', code: 'TIP-SHAPE', partId: 'PART004', createTime: '2024-01-11',
        children: [
          { id: 'PR021', level: 2, name: '耳软骨鼻尖塑形', code: 'TIP-EAR', partId: 'PART004', rebuildId: 'R011', duration: 1.5, status: 'enabled', statusName: '启用', remark: '耳软骨垫鼻尖', createTime: '2024-01-30' },
        ]
      },
    ]
  },
  // 唇部
  {
    id: 'PART005', level: 0, name: '唇部', code: 'LIP', status: 'enabled', statusName: '启用', createTime: '2024-01-01',
    children: [
      { id: 'R012', level: 1, name: '注射丰唇', code: 'LIP-FILL', partId: 'PART005', createTime: '2024-01-12',
        children: [
          { id: 'PR022', level: 2, name: '玻尿酸丰唇', code: 'LIP-HA', partId: 'PART005', rebuildId: 'R012', duration: 30, status: 'enabled', statusName: '启用', remark: '小分子玻尿酸', createTime: '2024-02-01' },
          { id: 'PR023', level: 2, name: '胶原蛋白丰唇', code: 'LIP-COL', partId: 'PART005', rebuildId: 'R012', duration: 30, status: 'enabled', statusName: '启用', remark: '猪源胶原蛋白', createTime: '2024-02-02' },
        ]
      },
      { id: 'R013', level: 1, name: '厚唇改薄', code: 'LIP-THIN', partId: 'PART005', createTime: '2024-01-13',
        children: [
          { id: 'PR024', level: 2, name: '厚唇修薄术', code: 'LIP-TRIM', partId: 'PART005', rebuildId: 'R013', duration: 1.0, status: 'enabled', statusName: '启用', remark: '黏膜组织切除', createTime: '2024-02-03' },
        ]
      },
    ]
  },
  // 颈部
  {
    id: 'PART006', level: 0, name: '颈部', code: 'NECK', status: 'enabled', statusName: '启用', createTime: '2024-01-01',
    children: [
      { id: 'R014', level: 1, name: '颈部拉皮', code: 'NECK-LIFT', partId: 'PART006', createTime: '2024-01-14',
        children: [
          { id: 'PR025', level: 2, name: '颈部小拉皮', code: 'NECK-MINI', partId: 'PART006', rebuildId: 'R014', duration: 1.5, status: 'enabled', statusName: '启用', remark: '微创提升', createTime: '2024-02-04' },
          { id: 'PR026', level: 2, name: '颈部大拉皮', code: 'NECK-FULL', partId: 'PART006', rebuildId: 'R014', duration: 180, status: 'enabled', statusName: '启用', remark: '传统拉皮手术', createTime: '2024-02-05' },
        ]
      },
    ]
  },
  // 胸部
  {
    id: 'PART007', level: 0, name: '胸部', code: 'BREAST', status: 'enabled', statusName: '启用', createTime: '2024-01-01',
    children: [
      { id: 'R015', level: 1, name: '假体隆胸', code: 'BREAST-IMPLANT', partId: 'PART007', createTime: '2024-01-15',
        children: [
          { id: 'PR027', level: 2, name: '圆型假体隆胸', code: 'BR-ROUND', partId: 'PART007', rebuildId: 'R015', duration: 180, status: 'enabled', statusName: '启用', remark: '上级饱满', createTime: '2024-02-06' },
          { id: 'PR028', level: 2, name: '水滴型假体隆胸', code: 'BR-DROP', partId: 'PART007', rebuildId: 'R015', duration: 180, status: 'enabled', statusName: '启用', remark: '自然下垂形态', createTime: '2024-02-07' },
          { id: 'PR029', level: 2, name: '复合隆胸', code: 'BR-COMBO', partId: 'PART007', rebuildId: 'R015', duration: 240, status: 'enabled', statusName: '启用', remark: '假体+脂肪', createTime: '2024-02-08' },
        ]
      },
      { id: 'R016', level: 1, name: '自体脂肪隆胸', code: 'BREAST-FAT', partId: 'PART007', createTime: '2024-01-16',
        children: [
          { id: 'PR030', level: 2, name: '自体脂肪隆胸', code: 'BR-FAT', partId: 'PART007', rebuildId: 'R016', duration: 180, status: 'enabled', statusName: '启用', remark: '一次填充', createTime: '2024-02-09' },
          { id: 'PR031', level: 2, name: 'PRP脂肪隆胸', code: 'BR-PRP', partId: 'PART007', rebuildId: 'R016', duration: 200, status: 'enabled', statusName: '启用', remark: 'PRP辅助提高存活率', createTime: '2024-02-10' },
        ]
      },
      { id: 'R017', level: 1, name: '巨乳缩小', code: 'BREAST-RED', partId: 'PART007', createTime: '2024-01-17',
        children: [
          { id: 'PR032', level: 2, name: '垂直切口巨乳缩小', code: 'BR-VERT', partId: 'PART007', rebuildId: 'R017', duration: 240, status: 'enabled', statusName: '启用', remark: '棒棒糖法', createTime: '2024-02-11' },
        ]
      },
    ]
  },
  // 腹部
  {
    id: 'PART008', level: 0, name: '腹部', code: 'ABDOMEN', status: 'enabled', statusName: '启用', createTime: '2024-01-01',
    children: [
      { id: 'R018', level: 1, name: '腹壁成形', code: 'ABDO-FORM', partId: 'PART008', createTime: '2024-01-18',
        children: [
          { id: 'PR033', level: 2, name: '迷你腹壁成形', code: 'ABDO-MINI', partId: 'PART008', rebuildId: 'R018', duration: 2.0, status: 'enabled', statusName: '启用', remark: '下腹切口', createTime: '2024-02-12' },
          { id: 'PR034', level: 2, name: '全腹壁成形', code: 'ABDO-FULL', partId: 'PART008', rebuildId: 'R018', duration: 240, status: 'enabled', statusName: '启用', remark: '腹直肌收紧+去皮', createTime: '2024-02-13' },
        ]
      },
      { id: 'R019', level: 1, name: '腹部抽脂', code: 'ABDO-LIPO', partId: 'PART008', createTime: '2024-01-19',
        children: [
          { id: 'PR035', level: 2, name: '腹部负压抽脂', code: 'ABDO-NEG', partId: 'PART008', rebuildId: 'R019', duration: 2.0, status: 'enabled', statusName: '启用', remark: '传统负压', createTime: '2024-02-14' },
          { id: 'PR036', level: 2, name: '腹部水动力抽脂', code: 'ABDO-WATER', partId: 'PART008', rebuildId: 'R019', duration: 150, status: 'enabled', statusName: '启用', remark: '水流冲刷', createTime: '2024-02-15' },
          { id: 'PR037', level: 2, name: '腹部威塑抽脂', code: 'ABDO-VASER', partId: 'PART008', rebuildId: 'R019', duration: 180, status: 'enabled', statusName: '启用', remark: '超声波溶脂', createTime: '2024-02-16' },
        ]
      },
    ]
  },
  // 腰腹
  {
    id: 'PART009', level: 0, name: '腰腹', code: 'WAIST', status: 'enabled', statusName: '启用', createTime: '2024-01-01',
    children: [
      { id: 'R020', level: 1, name: '腰腹环吸', code: 'WAIST-LIPO', partId: 'PART009', createTime: '2024-01-20',
        children: [
          { id: 'PR038', level: 2, name: '腰腹360°环吸', code: 'WST-360', partId: 'PART009', rebuildId: 'R020', duration: 180, status: 'enabled', statusName: '启用', remark: '腰腹一圈抽吸塑形', createTime: '2024-02-17' },
        ]
      },
    ]
  },
  // 臀部
  {
    id: 'PART010', level: 0, name: '臀部', code: 'HIP', status: 'enabled', statusName: '启用', createTime: '2024-01-01',
    children: [
      { id: 'R021', level: 1, name: '臀部填充', code: 'HIP-FILL', partId: 'PART010', createTime: '2024-01-21',
        children: [
          { id: 'PR039', level: 2, name: '假体丰臀', code: 'HIP-IMPLANT', partId: 'PART010', rebuildId: 'R021', duration: 180, status: 'enabled', statusName: '启用', remark: '硅胶假体植入', createTime: '2024-02-18' },
          { id: 'PR040', level: 2, name: '自体脂肪丰臀', code: 'HIP-FAT', partId: 'PART010', rebuildId: 'R021', duration: 150, status: 'enabled', statusName: '启用', remark: '脂肪填充塑形', createTime: '2024-02-19' },
        ]
      },
      { id: 'R022', level: 1, name: '臀部抽脂', code: 'HIP-LIPO', partId: 'PART010', createTime: '2024-01-22',
        children: [
          { id: 'PR041', level: 2, name: '臀部抽脂塑形', code: 'HIP-TRIM', partId: 'PART010', rebuildId: 'R022', duration: 2.0, status: 'enabled', statusName: '启用', remark: '去除多余脂肪', createTime: '2024-02-20' },
        ]
      },
    ]
  },
  // 手臂
  {
    id: 'PART011', level: 0, name: '手臂', code: 'ARM', status: 'enabled', statusName: '启用', createTime: '2024-01-01',
    children: [
      { id: 'R023', level: 1, name: '手臂抽脂', code: 'ARM-LIPO', partId: 'PART011', createTime: '2024-01-23',
        children: [
          { id: 'PR042', level: 2, name: '手臂环吸', code: 'ARM-CIRCLE', partId: 'PART011', rebuildId: 'R023', duration: 1.5, status: 'enabled', statusName: '启用', remark: '上臂360°抽吸', createTime: '2024-02-21' },
          { id: 'PR043', level: 2, name: '蝴蝶袖去除', code: 'ARM-BUTTER', partId: 'PART011', rebuildId: 'R023', duration: 2.0, status: 'enabled', statusName: '启用', remark: '去脂+收紧皮肤', createTime: '2024-02-22' },
        ]
      },
    ]
  },
  // 腿部
  {
    id: 'PART013', level: 0, name: '腿部', code: 'LEG', status: 'enabled', statusName: '启用', createTime: '2024-01-01',
    children: [
      { id: 'R024', level: 1, name: '大腿环吸', code: 'THIGH-LIPO', partId: 'PART013', createTime: '2024-01-24',
        children: [
          { id: 'PR044', level: 2, name: '大腿360°环吸', code: 'THIGH-360', partId: 'PART013', rebuildId: 'R024', duration: 150, status: 'enabled', statusName: '启用', remark: '大腿一圈抽吸', createTime: '2024-02-23' },
          { id: 'PR045', level: 2, name: '大腿前侧抽脂', code: 'THIGH-FRONT', partId: 'PART013', rebuildId: 'R024', duration: 1.5, status: 'enabled', statusName: '启用', remark: '仅前侧塑形', createTime: '2024-02-24' },
          { id: 'PR046', level: 2, name: '大腿后侧抽脂', code: 'THIGH-BACK', partId: 'PART013', rebuildId: 'R024', duration: 1.5, status: 'enabled', statusName: '启用', remark: '后侧及臀下缘', createTime: '2024-02-25' },
        ]
      },
      { id: 'R025', level: 1, name: '小腿抽脂', code: 'CALF-LIPO', partId: 'PART013', createTime: '2024-01-25',
        children: [
          { id: 'PR047', level: 2, name: '小腿抽脂塑形', code: 'CALF-TRIM', partId: 'PART013', rebuildId: 'R025', duration: 1.5, status: 'enabled', statusName: '启用', remark: '肌肉型需配合肉毒', createTime: '2024-02-26' },
        ]
      },
    ]
  },
];

// 过滤后的树形数据
const treeData = computed(() => {
  if (!searchParam.partName) return mockTreeData;
  return mockTreeData.filter(part =>
    part.name.includes(searchParam.partName)
  );
});

// 根据部位过滤重建项目
const filteredRebuildOptions = computed(() => {
  if (!form.partId) return rebuildOptions.value;
  return rebuildOptions.value.filter(r => r.partId === form.partId);
});

// 弹窗相关
const dialogVisible = ref(false);
const dialogTitle = ref('新增部位');
const dialogWidth = ref('50%');
const formRef = ref();
const currentLevel = ref(0);
let editingRow = ref<any>(null);
const imagePickerVisible = ref(false);

const openImagePicker = () => {
  imagePickerVisible.value = true;
};

const onImageAreaConfirm = (rect: { x: number; y: number; w: number; h: number }) => {
  form.imageLocation = stringifyPartImageLocation(rect);
};

const onPartSearch = () => {
  // 搜索时自动展开相关节点
};

const handleAdd = (row: any) => {
  editingRow.value = null;
  // 顶层"新增部位"按钮 → 新增部位（level 0）
  if (row.level === undefined) {
    currentLevel.value = 0;
    dialogTitle.value = '新增部位';
  }
  // 部位行"新增重建项目" → 新增重建项目（level 1）
  else if (row.level === 0) {
    currentLevel.value = 1;
    dialogTitle.value = '新增重建项目';
    form.partId = row.id || '';
  }
  // 重建项目行"新增项目" → 新增项目（level 2）
  else if (row.level === 1) {
    currentLevel.value = 2;
    dialogTitle.value = '新增项目';
    form.partId = row.partId || '';
    form.rebuildId = row.id || '';
  }
  dialogVisible.value = true;
};

const handleEdit = (row: any) => {
  editingRow.value = row;
  currentLevel.value = row.level;
  if (row.level === 0) {
    dialogTitle.value = '编辑部位';
    form.name = row.name;
    form.code = row.code || '';
    form.status = row.status || 'enabled';
    form.imageLocation = row.imageLocation || '';
  } else if (row.level === 1) {
    dialogTitle.value = '编辑重建项目';
    form.partId = row.partId || '';
    form.name = row.name;
    form.code = row.code || '';
  } else {
    dialogTitle.value = '编辑项目';
    form.partId = row.partId || '';
    form.rebuildId = row.rebuildId || '';
    form.name = row.name;
    form.code = row.code || '';
    form.duration = row.duration || 0;
    form.status = row.status || 'enabled';
    form.remark = row.remark || '';
  }
  dialogVisible.value = true;
};

const handleDelete = (row: any) => {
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
  form.code = '';
  form.partId = '';
  form.rebuildId = '';
  form.duration = 0;
  form.status = 'enabled';
  form.remark = '';
  form.imageLocation = '';
};

const onPartChange = () => {
  form.rebuildId = '';
};

const form = reactive({
  name: '',
  code: '',
  partId: '',
  rebuildId: '',
  duration: 0,
  status: 'enabled',
  remark: '',
});

const rules = reactive({
  name: [
    { required: true, message: '请输入名称', trigger: 'blur' },
  ],
  partId: [
    { required: true, message: '请选择部位', trigger: 'change' },
  ],
  rebuildId: [
    { required: true, message: '请选择重建项目', trigger: 'change' },
  ],
});
</script>

<style lang="scss" scoped>
.project-management {
  padding: 16px;
  .search-bar {
    display: flex;
    justify-content: space-between;
    margin-bottom: 16px;
  }
  .tree-content {
    margin-bottom: 60px;
  }
  .action-bar {
    position: fixed;
    bottom: 20px;
    right: 20px;
    z-index: 100;
  }
}
</style>
