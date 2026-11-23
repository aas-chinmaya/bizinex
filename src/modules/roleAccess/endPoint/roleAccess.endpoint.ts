export const ROLE_ACCESS_ENDPOINTS = {
  ASSIGN_PERMISSIONS: '/access/assign-permissions',
  GET_PERMISSIONS: '/access/role-permissions',
  GET_ACCESS_ROUTES: (roleId: string | number) => `/access/access-routes/${roleId}`,
  EDIT_PERMISSIONS: '/access/edit-permissions',
  REVOKE_PERMISSION: '/access/revoke-permission',
};