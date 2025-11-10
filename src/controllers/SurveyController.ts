import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { SurveyRepository } from '@repositories/SurveyRepository';
import { extractSimpleMessage } from '@helpers/CommonHelper';
import { PaginationOptionIt } from '@interfaces/commonInterface';

const repository = new SurveyRepository();

export class SurveyController {
 // List all surveys with optional pagination and search
 async index(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const surveys: object[] | PaginationOptionIt = await repository.index(req);
   res.status(StatusCodes.OK).json(surveys);
  } catch (err) {
   next(err);
  }
 }

 // Retrieve a single survey by ID
//  async find(req: Request, res: Response, next: NextFunction): Promise<void> {
//   try {
//    const id: number = Number(req.params.id);
//    const survey: object = await repository.find(id);
//    res.status(StatusCodes.OK).json({ survey });
//   } catch (err) {
//    next(err);
//   }
//  }

 // Create a new survey
//  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
//   try {
//    const survey = await repository.create(req);
//    res.status(StatusCodes.OK).json({ survey, message: req.i18n.t('survey:create_success') });
//   } catch (err) {
//    next(err);
//   }
//  }

 // Update an existing survey
//  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
//   try {
//    const id: number = Number(req.params.id);
//    const survey: object = await repository.update(id, req);
//    res.status(StatusCodes.OK).json({ survey, message: req.i18n.t('survey:update_success') });
//   } catch (err) {
//    next(err);
//   }
//  }

 // Delete one or more surveys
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
