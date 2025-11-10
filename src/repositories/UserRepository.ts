import { Request } from 'express';
import bcrypt from 'bcrypt';
import { matchedData } from 'express-validator';
import { UserSerializer } from '@serializers/UserSerializer';
import { generateSecurePassword } from '@helpers/CommonHelper';
import prisma from '@settings/prisma';
import { IUser, SafeUser } from '@interfaces/userInterface';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { Prisma } from '@prisma/client';
import { languages } from '@settings/static-data';

const { BCRYPT_PASSWORD, SALT_ROUNDS } = process.env;

export class UserRepository {
 // List all users with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.UserWhereInput = { userType: 'SYSTEM_USER' };
  let sortBy: string | null = 'id';
  let sortOrder: 'desc' | 'asc' | null = 'desc';
  let data: object[] | PaginationOptionIt;
  const sortableFields = ['id', 'firstName', 'lastName', 'email', 'phone', 'lang', 'role', 'status'];

  const selectColumns: Prisma.UserSelect = {
   id: true,
   uuid: true,
   firstName: true,
   lastName: true,
   phone: true,
   email: true,
   lang: true,
   status: true,
   roleUuid: true,
   role: true,
   createdAt: true,
   updatedAt: true,
  };

  if (searchTerm) {
   whereQuery = {
    ...whereQuery,
    OR: [
     { firstName: { contains: searchTerm, mode: 'insensitive' } },
     { lastName: { contains: searchTerm, mode: 'insensitive' } },
     { email: { contains: searchTerm, mode: 'insensitive' } },
     { phone: { contains: searchTerm, mode: 'insensitive' } },
     { role: { name: { contains: searchTerm, mode: 'insensitive' } } },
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

  const query: Prisma.UserFindManyArgs = {
   select: selectColumns,
   where: whereQuery,
   skip: offset,
   take: perPage,
  };

  if (sortBy && sortOrder) {
   if (sortBy === 'role') {
    query.orderBy = { role: { name: sortOrder } };
   } else {
    query.orderBy = { [sortBy]: sortOrder };
   }
  }

  const total: number = await prisma.user.count({ where: whereQuery });
  const items: IUser[] = (await prisma.user.findMany(query)) as unknown as IUser[];

  const serializedItems = UserSerializer.serializeArrayForList(items, req);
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

 // Retrieve the necessary requirements for creating a user
 async requirements(): Promise<{ languages: object[]; roles: object[] }> {
  const roles = await prisma.role.findMany({
   select: { id: true, uuid: true, name: true },
  });

  return { languages: languages, roles };
 }

 // Find a user by ID and return detailed information
 async find(id: number, mode: string, req: Request): Promise<object> {
  const user = await prisma.user.findFirstOrThrow({
   where: { id, userType: 'SYSTEM_USER' },
   include: { role: true },
  });

  let serializedUser;
  if (mode === 'edit') {
   serializedUser = UserSerializer.serializeForEdit(user);
  } else {
   serializedUser = UserSerializer.serializeForView(user, req);
  }

  await prisma.$disconnect();
  return serializedUser;
 }

 // Create a new user
 async create(req: Request): Promise<{ user: SafeUser; password_text: string }> {
  const body = matchedData(req);
  const firstName = body.first_name as string;
  const lastName = body.last_name as string;
  const email = body.email as string;
  const phone = body.phone as string;
  const lang = body.lang as string;
  const roleUuid = body.role as string;
  const userType = 'SYSTEM_USER';
  const isCompanyMainContact = false;
  const passwordText = (body.password as string) || generateSecurePassword(8);
  const status = !!req.body.status;
  const hash = bcrypt.hashSync(passwordText + BCRYPT_PASSWORD, parseInt(SALT_ROUNDS as string, 10));

  const user = await prisma.user.create({
   data: {
    firstName,
    lastName,
    email,
    phone,
    lang,
    status,
    isCompanyMainContact,
    password: hash,
    roleUuid,
    userType,
    createdBy: req.user?.uuid,
   },
   include: { role: true },
  });

  await prisma.$disconnect();
  return { user: await UserSerializer.serialize(user), password_text: passwordText };
 }

 // Update an existing user
 async update(id: number, req: Request): Promise<object> {
  const body = matchedData(req);
  const firstName = body.first_name as string;
  const lastName = body.last_name as string;
  const email = body.email as string;
  const phone = body.phone as string;
  const lang = body.lang as string;
  const status = !!req.body.status;
  const roleUuid = body.role as string;
  const passwordText = body.password as string | null;
  const userType = 'SYSTEM_USER';
  const isCompanyMainContact = false;

  let userData = {
   firstName,
   lastName,
   email,
   phone,
   lang,
   status,
   isCompanyMainContact,
   roleUuid,
   userType,
   updatedBy: req.user?.uuid,
  };

  if (passwordText) {
   const hash = bcrypt.hashSync(passwordText + BCRYPT_PASSWORD, parseInt(SALT_ROUNDS as string, 10));
   Object.assign(userData, { password: hash });
  }

  const updatedUser = await prisma.user.update({
   where: { id },
   data: userData,
   include: { role: true },
  });

  const serializedUser = UserSerializer.serializeForView(updatedUser, req);
  await prisma.$disconnect();
  return serializedUser;
 }

 // Delete users by IDs
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);
  await prisma.user.deleteMany({
   where: { id: { in: ids }, userType: "SYSTEM_USER" },
  });

  await prisma.$disconnect();
 }
}
