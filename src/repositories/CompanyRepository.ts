import prisma from '@settings/prisma';
import { Request } from 'express';
import { matchedData } from 'express-validator';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { CompanySerializer } from '@serializers/CompanySerializer';
import { Prisma } from '@prisma/client';
import { ICompany } from '@interfaces/companyInterface';

export class CompanyRepository {
 // List all companies with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.CompanyWhereInput = {};
  let sortBy: string | null = 'id';
  let sortOrder: 'desc' | 'asc' | null = 'desc';
  const sortableFields = ['id', 'name', 'email', 'phone', 'city', 'country', 'activity'];

  const selectColumns: Prisma.CompanySelect = {
   id: true,
   uuid: true,
   name: true,
   email: true,
   phone: true,
   address: true,
   city: true,
   zipCode: true,
   country: true,
   website: true,
   activity: true,
   numberOfEmployees: true,
   status: true,
  };

  if (searchTerm) {
   whereQuery = {
    OR: [
     { name: { contains: searchTerm, mode: 'insensitive' } },
     { email: { contains: searchTerm, mode: 'insensitive' } },
     { phone: { contains: searchTerm, mode: 'insensitive' } },
     { city: { contains: searchTerm, mode: 'insensitive' } },
     { country: { contains: searchTerm, mode: 'insensitive' } },
     { activity: { contains: searchTerm, mode: 'insensitive' } },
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

  const query: Prisma.CompanyFindManyArgs = {
   select: selectColumns,
   where: whereQuery,
   skip: offset,
   take: perPage,
  };

  if (sortBy && sortOrder) {
   query.orderBy = { [sortBy]: sortOrder };
  }

  const total: number = await prisma.company.count({ where: whereQuery });
  const items: ICompany[] = (await prisma.company.findMany(query)) as ICompany[];
  const serializedItems = CompanySerializer.serializeArrayForList(items);
  const lastPage = page * perPage >= total;

  return {
   data: serializedItems,
   meta: { page, per_page: perPage, total, last_page: lastPage },
  };
 }

 // Retrieve a single company by ID
 async find(id: number): Promise<object> {
  const company = await prisma.company.findFirstOrThrow({
   where: { id },
  });

  await prisma.$disconnect();
  return CompanySerializer.serialize(company);
 }

 // Create a new company
 async create(req: Request): Promise<object> {
  const body = matchedData(req);
  const data = {
   name: body.name as string,
   email: body.email as string,
   phone: body.phone as string,
   address: body.address as string,
   city: body.city as string,
   zipCode: body.zip_code as string,
   country: body.country as string,
   website: body.website as string,
   activity: body.activity as string,
   numberOfEmployees: Number(body.number_of_employees || 0),
   status: !!req.body.status,
   createdBy: req.user?.uuid,
   updatedBy: req.user?.uuid,
  };

  const company = await prisma.company.create({ data });
  await prisma.$disconnect();
  return CompanySerializer.serialize(company);
 }

 // Update an existing company
 async update(id: number, req: Request): Promise<object> {

    
  const body = matchedData(req);

  const data = {
   name: body.name as string,
   email: body.email as string,
   phone: body.phone as string,
   address: body.address as string,
   city: body.city as string,
   zipCode: body.zip_code as string,
   country: body.country as string,
   website: body.website as string,
   activity: body.activity as string,
   numberOfEmployees: Number(body.number_of_employees || 0),
   status: !!req.body.status,
   updatedBy: req.user?.uuid,
  };

  const updatedCompany = await prisma.company.update({
   where: { id },
   data,
  });

  await prisma.$disconnect();
  return CompanySerializer.serialize(updatedCompany);
 }

 // Delete multiple companies
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);

  await prisma.company.deleteMany({
   where: { id: { in: ids } },
  });

  await prisma.$disconnect();
 }
}
