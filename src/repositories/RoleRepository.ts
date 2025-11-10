import { Request } from 'express';
import { matchedData } from 'express-validator';
import prisma from '@settings/prisma';
import { RoleSerializer } from '@serializers/RoleSerializer';
import { IRole } from '@interfaces/roleInterface';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { Prisma } from '@prisma/client';

export class RoleRepository {
 // List all roles with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.RoleWhereInput = {};
  let sortBy: string | null = 'id';
  let sortOrder: 'desc' | 'asc' | null = 'desc';
  let data: object[] | PaginationOptionIt;
  const sortableFields = ['id', 'name'];

  const selectColumns: Prisma.RoleSelect = {
   id: true,
   uuid: true,
   name: true,
   description: true,
   createdAt: true,
   updatedAt: true,
   createdBy: true,
   updatedBy: true,
  };

  if (searchTerm) {
   whereQuery = {
    OR: [
     { name: { contains: searchTerm, mode: 'insensitive' } },
     { description: { contains: searchTerm, mode: 'insensitive' } },
    ],
   };
  }

  if (req.query.sortBy && sortableFields.includes(req.query.sortBy as string)) {
   sortBy = req.query.sortBy as string;
  }

  if (req.query.sortOrder === 'asc' || req.query.sortOrder === 'desc') {
   sortOrder = req.query.sortOrder as 'asc' | 'desc';
  } else if (req.query.sortOrder === 'none') {
   sortBy = null;
   sortOrder = null;
  }

  const query: Prisma.RoleFindManyArgs = {
   select: selectColumns,
   where: whereQuery,
   skip: offset,
   take: perPage,
  };

  if (sortBy && sortOrder) {
   query.orderBy = { [sortBy]: sortOrder };
  }

  const total: number = await prisma.role.count({ where: whereQuery });
  const items: IRole[] = (await prisma.role.findMany(query)) as IRole[];
  const serializedItems = RoleSerializer.serializeArrayForList(items);
  const lastPage = page * perPage >= total;

  if (perPage > 0) {
   data = {
    data: serializedItems,
    meta: { page, per_page: perPage, total, last_page: lastPage },
   };
  } else {
   data = serializedItems;
  }

  await prisma.$disconnect();
  return data;
 }

 // Retrieve and group permissions by category for frontend display
 async requirements(): Promise<{ permissions: Record<string, object[]> }> {
  const permissions = await prisma.permission.findMany({
   select: {
    id: true,
    name: true,
    category: true,
    description: true,
   },
  });

  // Group permissions by category
  const groupedPermissions = permissions.reduce(
   (acc, permission) => {
    const { category } = permission;
    if (!acc[category]) {
     acc[category] = [];
    }
    acc[category].push(permission);
    return acc;
   },
   {} as Record<string, object[]>,
  );

  return { permissions: groupedPermissions };
 }

 // Retrieve a single role by ID
 async find(id: number, mode: string): Promise<object> {
  const role = await prisma.role.findFirstOrThrow({
   where: { id },
   include: {
    rolePermissions: {
     include: {
      role: true,
      permission: true,
     },
    },
   },
  });

  let serializedRole;
  if (mode === 'edit') {
   serializedRole = RoleSerializer.serializeForEdit(role);
  } else {
   serializedRole = RoleSerializer.serializeForView(role);
  }

  await prisma.$disconnect();
  return serializedRole;
 }

 // Create a new role
 async create(req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const description = body.description as string;
  const permissions = body.permissions as number[];

  const role = await prisma.$transaction(async transaction => {
   const role = await transaction.role.create({
    data: {
     name,
     description,
     createdBy: req.user?.uuid,
     updatedBy: req.user?.uuid,
    },
   });

   if (permissions.length > 0) {
    await transaction.rolePermission.createMany({
     data: permissions.map(permissionId => ({
      roleId: newRole.id,
      permissionId,
     })),
    });
   }

   const newRole = await prisma.role.findFirstOrThrow({
    where: { id: role.id },
    include: {
     rolePermissions: {
      include: {
       role: true,
       permission: true,
      },
     },
    },
   });

   return newRole;
  });

  await prisma.$disconnect();
  return RoleSerializer.serializeForView(role);
 }

 // Update an existing role
 async update(id: number, req: Request): Promise<object> {
  const body = matchedData(req);
  const name = body.name as string;
  const description = body.description as string;
  const permissions = body.permissions as number[];

  const role = await prisma.$transaction(async transaction => {
   await transaction.rolePermission.deleteMany({
    where: { roleId: id },
   });

   if (permissions.length > 0) {
    await transaction.rolePermission.createMany({
     data: permissions.map(permissionId => ({
      roleId: id,
      permissionId,
     })),
    });
   }

   const updatedRole = await transaction.role.update({
    where: { id },
    data: {
     name,
     description,
     updatedBy: req.user?.uuid,
    },
    include: {
     rolePermissions: {
      include: {
       role: true,
       permission: true,
      },
     },
    },
   });

   return updatedRole;
  });

  await prisma.$disconnect();
  return RoleSerializer.serializeForView(role);
 }

 // Delete multiple roles by their IDs
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);
  await prisma.role.deleteMany({
   where: { id: { in: ids } },
  });

  await prisma.$disconnect();
 }
}
