import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { CompanyRepository } from '@repositories/CompanyRepository';
import { extractSimpleMessage } from '@helpers/CommonHelper';
import { PaginationOptionIt } from '@interfaces/commonInterface';

const repository = new CompanyRepository();

export class CompanyController {
 // List all companies with optional pagination and search
 async index(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const companies: object[] | PaginationOptionIt = await repository.index(req);
   res.status(StatusCodes.OK).json(companies);
  } catch (err) {
   next(err);
  }
 }

 // Retrieve a single company by ID
 async find(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const company: object = await repository.find(id);
   res.status(StatusCodes.OK).json({ company });
  } catch (err) {
   next(err);
  }
 }

 // Create a new company
 async create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const company = await repository.create(req);
   res.status(StatusCodes.OK).json({ company, message: req.i18n.t('company:create_success') });
  } catch (err) {
   next(err);
  }
 }

 // Update an existing company
 async update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const company: object = await repository.update(id, req);
   res.status(StatusCodes.OK).json({ company, message: req.i18n.t('company:update_success') });
  } catch (err) {
   next(err);
  }
 }

 // Delete one or more companies
 async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   await repository.delete(req);
   res.status(StatusCodes.OK).json({ message: req.i18n.t('common:delete_success') });
  } catch (err: any) {
   const errorMessage = extractSimpleMessage(err.message);

   res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
    message: errorMessage || req.i18n.t('common:delete_error'),
   });
  }
 }
}
