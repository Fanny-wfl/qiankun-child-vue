<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import type { Rule } from 'ant-design-vue/es/form'
import {
  Table,
  Form,
  FormItem,
  Input,
  Select,
  SelectOption,
  Button,
  Modal,
  Avatar,
  Space,
  Popconfirm,
  message,
} from 'ant-design-vue'
import type { TableColumnsType, TablePaginationConfig } from 'ant-design-vue'
import type {
  UserRecord,
  UserFormModel,
  UserFilterParams,
  UserStatus,
  UserRole,
  TableRowKey,
} from '@/types/user'

// 常量
const ROLE_OPTIONS: { label: string; value: UserRole }[] = [
  { label: '管理员', value: 'admin' },
  { label: '编辑', value: 'editor' },
  { label: '访客', value: 'viewer' },
]
const STATUS_OPTIONS: { label: string; value: UserStatus }[] = [
  { label: '启用', value: 'active' },
  { label: '禁用', value: 'disabled' },
]

// 表格与列表
const loading = ref(false)
const dataSource = ref<UserRecord[]>([])
const selectedRowKeys = ref<TableRowKey[]>([])
const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total: number) => `共 ${total} 条`,
})

// 高级筛选
const filterForm = reactive<UserFilterParams>({
  username: undefined,
  phone: undefined,
  role: undefined,
  status: undefined,
})
const filterFormRef = ref()

// 新增/编辑弹窗
const modalVisible = ref(false)
const modalTitle = computed(() => (editingId.value ? '编辑用户' : '新增用户'))
const editingId = ref<string | null>(null)
const formRef = ref()
const formModel = reactive<UserFormModel>({
  username: '',
  phone: '',
  password: '',
  role: 'viewer',
  status: 'active',
})
const formRules: Record<string, Rule[]> = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  phone: [{ required: true, message: '请输入手机号', trigger: 'blur' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }],
}

// 模拟接口：获取用户列表
async function fetchUserList() {
  loading.value = true
  try {
    // 模拟请求
    await new Promise((r) => setTimeout(r, 300))
    const total = 48
    const roles: UserRole[] = ['admin', 'editor', 'viewer']
    const list: UserRecord[] = Array.from({ length: 10 }, (_, i) => {
      const idx = (pagination.current - 1) * pagination.pageSize + i + 1
      return {
        id: `user-${idx}`,
        username: `用户${idx}`,
        phone: `138${String(10000000 + idx).slice(0, 8)}`,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${idx}`,
        role: roles[idx % 3] as UserRole,
        status: (idx % 5 === 0 ? 'disabled' : 'active') as UserStatus,
        createdAt: new Date(Date.now() - idx * 86400000).toISOString().slice(0, 10),
      }
    })
    dataSource.value = list
    pagination.total = total
  } finally {
    loading.value = false
  }
}

// 筛选
function handleSearch() {
  pagination.current = 1
  fetchUserList()
}

function handleReset() {
  filterForm.username = undefined
  filterForm.phone = undefined
  filterForm.role = undefined
  filterForm.status = undefined
  pagination.current = 1
  fetchUserList()
}

// 分页
function handleTableChange(
  pag: TablePaginationConfig,
  _filters: Record<string, unknown>,
  _sorter: unknown,
) {
  if (pag?.current != null) pagination.current = pag.current
  if (pag?.pageSize != null) pagination.pageSize = pag.pageSize
  fetchUserList()
}

// 新增
function openAddModal() {
  editingId.value = null
  formModel.username = ''
  formModel.phone = ''
  formModel.password = ''
  formModel.role = 'viewer'
  formModel.status = 'active'
  modalVisible.value = true
}

// 编辑
function openEditModal(record: UserRecord) {
  editingId.value = record.id
  formModel.username = record.username
  formModel.phone = record.phone
  formModel.password = ''
  formModel.role = record.role
  formModel.status = record.status
  modalVisible.value = true
}

// 提交弹窗表单
async function handleModalOk() {
  try {
    await formRef.value?.validate()
    // 模拟提交
    await new Promise((r) => setTimeout(r, 200))
    message.success(editingId.value ? '编辑成功' : '新增成功')
    modalVisible.value = false
    fetchUserList()
  } catch (e) {
    // 校验失败不关闭
  }
}

function handleModalCancel() {
  modalVisible.value = false
}

// 删除单条
async function handleDelete(record: UserRecord) {
  await new Promise((r) => setTimeout(r, 200))
  message.success('删除成功')
  fetchUserList()
}

// 批量删除
async function handleBatchDelete() {
  if (selectedRowKeys.value.length === 0) {
    message.warning('请先选择要删除的用户')
    return
  }
  await new Promise((r) => setTimeout(r, 200))
  message.success(`已删除 ${selectedRowKeys.value.length} 条`)
  selectedRowKeys.value = []
  fetchUserList()
}

// 行选择（Table 的 onChange 签名为 (Key[], any[]) => void）
const rowSelection = computed(() => ({
  selectedRowKeys: selectedRowKeys.value,
  onChange: (keys: (string | number)[]) => {
    selectedRowKeys.value = keys as TableRowKey[]
  },
}))

// 表格列
const columns: TableColumnsType<UserRecord> = [
  { title: '头像', dataIndex: 'avatar', key: 'avatar', width: 80 },
  { title: '用户名', dataIndex: 'username', key: 'username', width: 120 },
  { title: '手机号', dataIndex: 'phone', key: 'phone', width: 140 },
  { title: '角色', dataIndex: 'role', key: 'role', width: 100 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 90 },
  { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt', width: 120 },
  { title: '操作', key: 'action', width: 160, fixed: 'right' },
]

onMounted(() => {
  fetchUserList()
})
</script>

<template>
  <div class="user-management">
    <div class="user-management__filter">
      <Form
        ref="filterFormRef"
        :model="filterForm"
        layout="inline"
        class="user-management__filter-form"
      >
        <FormItem label="用户名" name="username">
          <Input
            v-model:value="filterForm.username"
            placeholder="请输入用户名"
            allow-clear
            style="width: 160px"
          />
        </FormItem>
        <FormItem label="手机号" name="phone">
          <Input
            v-model:value="filterForm.phone"
            placeholder="请输入手机号"
            allow-clear
            style="width: 160px"
          />
        </FormItem>
        <FormItem label="角色" name="role">
          <Select
            v-model:value="filterForm.role"
            placeholder="请选择角色"
            allow-clear
            style="width: 120px"
          >
            <SelectOption
              v-for="opt in ROLE_OPTIONS"
              :key="opt.value"
              :value="opt.value"
              :label="opt.label"
            />
          </Select>
        </FormItem>
        <FormItem label="状态" name="status">
          <Select
            v-model:value="filterForm.status"
            placeholder="请选择状态"
            allow-clear
            style="width: 120px"
          >
            <SelectOption
              v-for="opt in STATUS_OPTIONS"
              :key="opt.value"
              :value="opt.value"
              :label="opt.label"
            />
          </Select>
        </FormItem>
        <FormItem>
          <Space>
            <Button type="primary" @click="handleSearch">查询</Button>
            <Button @click="handleReset">重置</Button>
          </Space>
        </FormItem>
      </Form>
    </div>

    <div class="user-management__toolbar">
      <Space>
        <Button type="primary" @click="openAddModal">新增用户</Button>
        <Popconfirm
          title="确定要删除所选用户吗？"
          ok-text="确定"
          cancel-text="取消"
          @confirm="handleBatchDelete"
        >
          <Button danger :disabled="selectedRowKeys.length === 0">
            批量删除 ({{ selectedRowKeys.length }})
          </Button>
        </Popconfirm>
      </Space>
    </div>

    <Table
      :columns="columns"
      :data-source="dataSource"
      :loading="loading"
      :row-selection="rowSelection"
      :pagination="pagination"
      row-key="id"
      :scroll="{ x: 900 }"
      @change="handleTableChange"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'avatar'">
          <Avatar :src="(record as UserRecord).avatar" :size="36">
            {{ (record as UserRecord).username?.charAt(0) }}
          </Avatar>
        </template>
        <template v-else-if="column.key === 'role'">
          {{ ROLE_OPTIONS.find((o) => o.value === (record as UserRecord).role)?.label ?? (record as UserRecord).role }}
        </template>
        <template v-else-if="column.key === 'status'">
          <span :class="['user-management__status-tag', `user-management__status-tag--${(record as UserRecord).status}`]">
            {{ (record as UserRecord).status === 'active' ? '启用' : '禁用' }}
          </span>
        </template>
        <template v-else-if="column.key === 'action'">
          <Space>
            <Button type="link" size="small" @click="openEditModal(record as UserRecord)">
              编辑
            </Button>
            <Popconfirm
              title="确定删除该用户吗？"
              ok-text="确定"
              cancel-text="取消"
              @confirm="handleDelete(record as UserRecord)"
            >
              <Button type="link" danger size="small">删除</Button>
            </Popconfirm>
          </Space>
        </template>
      </template>
    </Table>

    <Modal
      v-model:open="modalVisible"
      :title="modalTitle"
      ok-text="确定"
      cancel-text="取消"
      :mask-closable="false"
      @ok="handleModalOk"
      @cancel="handleModalCancel"
    >
      <Form
        ref="formRef"
        :model="formModel"
        :rules="formRules"
        layout="vertical"
        :label-col="{ span: 24 }"
      >
        <FormItem label="用户名" name="username">
          <Input v-model:value="formModel.username" placeholder="请输入用户名" />
        </FormItem>
        <FormItem label="手机号" name="phone">
          <Input v-model:value="formModel.phone" placeholder="请输入手机号" />
        </FormItem>
        <FormItem
          v-if="!editingId"
          label="密码"
          name="password"
        >
          <Input
            v-model:value="formModel.password"
            type="password"
            placeholder="请输入密码"
          />
        </FormItem>
        <FormItem label="角色" name="role">
          <Select v-model:value="formModel.role" placeholder="请选择角色">
            <SelectOption
              v-for="opt in ROLE_OPTIONS"
              :key="opt.value"
              :value="opt.value"
              :label="opt.label"
            />
          </Select>
        </FormItem>
        <FormItem label="状态" name="status">
          <Select v-model:value="formModel.status" placeholder="请选择状态">
            <SelectOption
              v-for="opt in STATUS_OPTIONS"
              :key="opt.value"
              :value="opt.value"
              :label="opt.label"
            />
          </Select>
        </FormItem>
      </Form>
    </Modal>
  </div>
</template>

<style lang="scss" scoped>
.user-management {
  padding: 16px;

  &__filter {
    margin-bottom: 16px;
  }

  &__filter-form {
    :deep(.ant-form-item) {
      margin-bottom: 8px;
    }
  }

  &__toolbar {
    margin-bottom: 16px;
  }

  &__status-tag {
    display: inline-block;
    padding: 2px 8px;
    border-radius: 4px;
    font-size: 12px;

    &--active {
      background: #f6ffed;
      color: #52c41a;
    }

    &--disabled {
      background: #fff2f0;
      color: #ff4d4f;
    }
  }
}
</style>
