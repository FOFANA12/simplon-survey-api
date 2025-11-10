import prisma from '@settings/prisma';
import { Request } from 'express';
import { matchedData } from 'express-validator';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { SurveySerializer } from '@serializers/SurveySerializer';
import { Prisma } from '@prisma/client';
import { ISurvey } from '@interfaces/surveyInterface';

export class SurveyRepository {
 // List all surveys with pagination and optional search
 async index(req: Request): Promise<object[] | PaginationOptionIt> {
  const searchTerm: string = req.query.searchTerm as string;
  const page: number = Number(req.query.page) || 1;
  const perPage: number = Number(req.query.perPage) || 100;
  const offset: number = (page - 1) * perPage;

  let whereQuery: Prisma.SurveyWhereInput = {};
  let sortBy: string | null = 'id';
  let sortOrder: 'desc' | 'asc' | null = 'desc';
  const sortableFields = ['id', 'title', 'company', 'status', 'createdAt'];

  const selectColumns: Prisma.SurveySelect = {
   id: true,
   uuid: true,
   title: true,
   company: true,
   status: true,
   createdAt: true,
  };

  if (searchTerm) {
   whereQuery = {
    OR: [
     { title: { contains: searchTerm, mode: 'insensitive' } },
     { description: { contains: searchTerm, mode: 'insensitive' } },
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

  const query: Prisma.SurveyFindManyArgs = {
   select: selectColumns,
   where: whereQuery,
   skip: offset,
   take: perPage,
  };

  if (sortBy && sortOrder) {
    if (sortBy === 'company') {
     query.orderBy = { company: { name: sortOrder } };
    } else {
     query.orderBy = { [sortBy]: sortOrder };
    }
   }

  const total: number = await prisma.survey.count({ where: whereQuery });
  const items: ISurvey[] = (await prisma.survey.findMany(query)) as ISurvey[];
  const serializedItems = SurveySerializer.serializeArrayForList(items, req);
  const lastPage = page * perPage >= total;

  return {
   data: serializedItems,
   meta: { page, per_page: perPage, total, last_page: lastPage },
  };
 }

 // Retrieve a single survey by ID
 //  async find(id: number): Promise<object> {
 //   const survey = await prisma.survey.findFirstOrThrow({
 //    where: { id },
 //    include: {
 //     sections: {
 //      include: {
 //       questions: {
 //        include: {
 //         options: true,
 //        },
 //       },
 //      },
 //     },
 //    },
 //   });

 //   await prisma.$disconnect();
 //   return SurveySerializer.serialize(survey);
 //  }

 // Create a new survey
 //  async create(req: Request): Promise<object> {
 //   const body = matchedData(req);
 //   const data = {
 //    title: body.title as string,
 //    description: body.description as string,
 //    status: body.status as string,
 //    createdBy: req.user?.uuid,
 //    companyUuid: body.companyUuid,
 //   };

 //   const survey = await prisma.survey.create({
 //    data,
 //    include: {
 //     sections: true,
 //    },
 //   });

 //   await prisma.$disconnect();
 //   return SurveySerializer.serialize(survey);
 //  }

 // Update an existing survey
 //  async update(id: number, req: Request): Promise<object> {
 //   const body = matchedData(req);

 //   const data = {
 //    title: body.title as string,
 //    description: body.description as string,
 //    status: body.status as string,
 //    updatedBy: req.user?.uuid,
 //   };

 //   const updatedSurvey = await prisma.survey.update({
 //    where: { id },
 //    data,
 //   });

 //   await prisma.$disconnect();
 //   return SurveySerializer.serialize(updatedSurvey);
 //  }

 // Delete multiple surveys
 async delete(req: Request): Promise<void> {
  const body = matchedData(req);
  const ids: number[] = body.ids.map(Number);

  await prisma.survey.deleteMany({
   where: { id: { in: ids } },
  });

  await prisma.$disconnect();
 }
}
