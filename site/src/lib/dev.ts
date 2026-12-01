// Dev only: roles to preview the site with, picked on /dev/pages.
export const devRoles = ['anon', 'member', 'admin'] as const;
export type DevRole = (typeof devRoles)[number];
export const devRoleLabels: Record<DevRole, string> = {
	anon: 'Visiteur anonyme',
	member: 'Membre',
	admin: 'Admin'
};
