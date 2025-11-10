import { IUser } from './userInterface';

export interface IRole {
 id: number;
 uuid: string;
 name: string;
 description: string | null;
 createdAt: Date;
 updatedAt: Date;
 createdBy: string | null;
 updatedBy: string | null;
 rolePermissions?: IRolePermission[];
 users?: IUserRole[];
}

export interface IPermission {
 id: number;
 uuid: string;
 name: string;
 description: string;
 roles?: IRolePermission[];
 category: string;
}

export interface IUserRole {
 userId: number;
 roleId: number;
 user: IUser;
 role: IRole;
 assignedAt: Date;
}

export interface IRolePermission {
 roleId: number;
 permissionId: number;
 role: IRole;
 permission: IPermission;
}
