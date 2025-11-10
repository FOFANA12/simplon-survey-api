import { Request } from 'express';
import bcrypt from 'bcrypt';
import { matchedData } from 'express-validator';
import { CompanyResponderSerializer } from '@serializers/CompanyResponderSerializer';
import { generateSecurePassword } from '@helpers/CommonHelper';
import prisma from '@settings/prisma';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { Prisma } from '@prisma/client';
import { languages } from '@settings/static-data';
import { UserSerializer } from '@serializers/UserSerializer';
import { SafeUser } from '@interfaces/userInterface';

const { BCRYPT_PASSWORD, SALT_ROUNDS } = process.env;

export class CompanyResponderRepository {
 // List all company responders with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.UserWhereInput = { userType: 'COMPANY_RESPONDER' };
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
  const serializedItems = CompanyResponderSerializer.serializeArrayForList(items, req);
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
   where: { id, userType: 'COMPANY_RESPONDER' },
   include: { role: true, company: true },
  });

  let serializedUser;
  if (mode === 'edit') {
   serializedUser = CompanyResponderSerializer.serializeForEdit(user);
  } else {
   serializedUser = CompanyResponderSerializer.serializeForView(user, req);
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
  const isCompanyMainContact = false;
  const userType = 'COMPANY_RESPONDER';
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
    companyUuid,
    userType,
    createdBy: req.user?.uuid,
   },
   include: { company: true },
  });

  return { user: await UserSerializer.serialize(user), password_text: passwordText };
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
  const isCompanyMainContact = false;
  const userType = 'COMPANY_RESPONDER';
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

  const updatedUser = await prisma.user.update({
   where: { id },
   data: userData,
   include: { role: true },
  });

  return CompanyResponderSerializer.serializeForView(updatedUser, req);
 }

 // Delete company responders by IDs
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);

  await prisma.user.deleteMany({
   where: { id: { in: ids }, userType: 'COMPANY_RESPONDER' },
  });
 }
}
