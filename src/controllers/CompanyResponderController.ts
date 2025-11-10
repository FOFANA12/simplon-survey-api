import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { CompanyResponderRepository } from '@repositories/CompanyResponderRepository';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { sendWelcomeEmail } from '@helpers/MailHelper';
import { extractSimpleMessage } from '@helpers/CommonHelper';

const repository = new CompanyResponderRepository();

export class CompanyResponderController {
 // List all responders
 async index(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const responders: object[] | PaginationOptionIt = await repository.index(req);
   res.status(StatusCodes.OK).json(responders);
  } catch (err) {
   next(err);
  }
 }

 // Retrieve requirements for creating a responder
 async requirements(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const results = await repository.requirements();
   res.status(StatusCodes.OK).json(results);
  } catch (err) {
   next(err);
  }
 }

 // Find a specific responder by ID
 async find(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const mode: string = req.query.mode as string;
   const responder: object = await repository.find(id, mode, req);
   res.status(StatusCodes.OK).json({ responder });
  } catch (err) {
   next(err);
  }
 }

 // Create a new responder
 async create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const { user, password_text } = await repository.create(req);
   await sendWelcomeEmail(user, password_text);
   res.status(StatusCodes.OK).json({ user, message: req.i18n.t('user:responder.create_success') });
  } catch (err) {
   next(err);
  }
 }

 // Update an existing responder
 async update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const responder: object = await repository.update(id, req);
   res.status(StatusCodes.OK).json({
    responder,
    message: req.i18n.t('user:responder.update_success'),
   });
  } catch (err) {
   next(err);
  }
 }

 // Delete responders by IDs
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
