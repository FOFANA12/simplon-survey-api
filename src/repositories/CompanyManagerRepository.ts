import { Request } from 'express';
import bcrypt from 'bcrypt';
import { matchedData } from 'express-validator';
import { CompanyManagerSerializer } from '@serializers/CompanyManagerSerializer';
import { generateSecurePassword } from '@helpers/CommonHelper';
import prisma from '@settings/prisma';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { Prisma } from '@prisma/client';
import { languages } from '@settings/static-data';
import { UserSerializer } from '@serializers/UserSerializer';
import { SafeUser } from '@interfaces/userInterface';

const { BCRYPT_PASSWORD, SALT_ROUNDS } = process.env;

export class CompanyManagerRepository {
 // List all company managers with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.UserWhereInput = { userType: 'COMPANY_MANAGER' };
  let sortBy: string | null = 'id';
  let sortOrder: 'desc' | 'asc' | null = 'desc';
  const sortableFields = ['id', 'firstName', 'lastName', 'company', 'email', 'phone', 'lang', 'status'];

  const selectColumns: Prisma.UserSelect = {
   id: true,
   uuid: true,
   firstName: true,
   lastName: true,
   phone: true,
   email: true,
   lang: true,
   status: true,
   isCompanyMainContact: true,
   companyUuid: true,
   company: true,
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
     { company: { name: { contains: searchTerm, mode: 'insensitive' } } },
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
   if (sortBy === 'company') {
    query.orderBy = { role: { name: sortOrder } };
   } else {
    query.orderBy = { [sortBy]: sortOrder };
   }
  }

  const total: number = await prisma.user.count({ where: whereQuery });
  const items = await prisma.user.findMany(query);
  const serializedItems = CompanyManagerSerializer.serializeArrayForList(items, req);
  const lastPage = page * perPage >= total;

  return {
   data: serializedItems,
   meta: { page, per_page: perPage, total, last_page: lastPage },
  };
 }

 // Retrieve requirements for creating a company manager
 async requirements(): Promise<{ languages: object[]; companies: object[] }> {
  const companies = await prisma.company.findMany({
   select: { id: true, uuid: true, name: true },
  });

  return { languages, companies };
 }

 // Find a specific company manager by ID
 async find(id: number, mode: string, req: Request): Promise<object> {
  const user = await prisma.user.findFirstOrThrow({
   where: { id, userType: 'COMPANY_MANAGER' },
   include: { role: true, company: true },
  });

  let serializedUser;
  if (mode === 'edit') {
   serializedUser = CompanyManagerSerializer.serializeForEdit(user);
  } else {
   serializedUser = CompanyManagerSerializer.serializeForView(user, req);
  }

  return serializedUser;
 }

 // Create a new company manager
 async create(req: Request): Promise<{ user: SafeUser; password_text: string }> {
  const body = matchedData(req);
  const firstName = body.first_name;
  const lastName = body.last_name;
  const email = body.email;
  const phone = body.phone;
  const lang = body.lang;
  const companyUuid = body.company;
  const passwordText = body.password || generateSecurePassword(8);
  const isCompanyMainContact = !!req.body.is_company_main_contact;
  const userType = 'COMPANY_MANAGER';
  const status = !!req.body.status;
  const hash = bcrypt.hashSync(passwordText + BCRYPT_PASSWORD, parseInt(SALT_ROUNDS as string, 10));

  const result = await prisma.$transaction(async tx => {
   // Création de l'utilisateur
   const user = await tx.user.create({
    data: {
     firstName,
     lastName,
     email,
     phone,
     lang,
     status,
     isCompanyMainContact,
     password: hash,
     companyUuid,
     userType,
     createdBy: req.user?.uuid,
    },
    include: { company: true },
   });

   if (isCompanyMainContact) {
    await tx.user.updateMany({
     where: {
      companyUuid,
      isCompanyMainContact: true,
      id: { not: user.id },
     },
     data: {
      isCompanyMainContact: false,
     },
    });
   }

   return user;
  });

  return { user: await UserSerializer.serialize(result), password_text: passwordText };
 }

 // Update an existing company manager
 async update(id: number, req: Request): Promise<object> {
  const body = matchedData(req);
  const firstName = body.first_name;
  const lastName = body.last_name;
  const email = body.email;
  const phone = body.phone;
  const lang = body.lang;
  const companyUuid = body.company;
  const isCompanyMainContact = !!req.body.is_company_main_contact;
  const userType = 'COMPANY_MANAGER';
  const status = !!req.body.status;
  const passwordText = body.password as string | null;

  const userData: Record<string, any> = {
   firstName,
   lastName,
   email,
   phone,
   lang,
   companyUuid,
   isCompanyMainContact,
   userType,
   status,
   updatedBy: req.user?.uuid,
  };

  if (passwordText) {
   const hash = bcrypt.hashSync(passwordText + BCRYPT_PASSWORD, parseInt(SALT_ROUNDS as string, 10));
   Object.assign(userData, { password: hash });
  }

  const updatedUser = await prisma.$transaction(async prisma => {
   const user = await prisma.user.update({
    where: { id },
    data: userData,
    include: { role: true },
   });

   if (isCompanyMainContact) {
    await prisma.user.updateMany({
     where: {
      companyUuid,
      isCompanyMainContact: true,
      id: { not: id },
     },
     data: {
      isCompanyMainContact: false,
     },
    });
   }

   return user;
  });

  return CompanyManagerSerializer.serializeForView(updatedUser, req);
 }

 // Delete company managers by IDs
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);

  await prisma.user.deleteMany({
   where: { id: { in: ids }, userType: 'COMPANY_MANAGER' },
  });
 }
}
