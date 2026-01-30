/**
 * 用户管理相关类型定义
 */

/** 用户状态枚举 */
export type UserStatus = 'active' | 'disabled'

/** 用户角色枚举 */
export type UserRole = 'admin' | 'editor' | 'viewer'

/** 用户列表项 */
export interface UserRecord {
  id: string
  username: string
  phone: string
  avatar?: string
  role: UserRole
  status: UserStatus
  createdAt: string
}

/** 新增/编辑用户表单 */
export interface UserFormModel {
  username: string
  phone: string
  password?: string
  role: UserRole
  status: UserStatus
}

/** 高级筛选参数 */
export interface UserFilterParams {
  username?: string
  phone?: string
  role?: UserRole
  status?: UserStatus
}

/** 分页参数 */
export interface PaginationParams {
  current: number
  pageSize: number
}

/** 分页结果 */
export interface PaginationResult<T> {
  list: T[]
  total: number
  current: number
  pageSize: number
}

/** 表格行选择 Key 类型 */
export type TableRowKey = string
