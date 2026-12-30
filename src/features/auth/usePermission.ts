import { useAppSelector } from '@/app/hooks'
import type { Permission } from '@/shared/types'

export const usePermission = (permission: Permission) =>
  useAppSelector((state) => state.auth.user?.permissions.includes(permission) ?? false)
