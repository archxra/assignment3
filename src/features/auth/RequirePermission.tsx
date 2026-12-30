import { Outlet } from 'react-router-dom'
import { Forbidden } from '@/shared/LoadStatus'
import type { Permission } from '@/shared/types'
import { usePermission } from './usePermission'

export function RequirePermission({ permission }: { permission: Permission }) {
  return usePermission(permission) ? <Outlet /> : <Forbidden />
}
