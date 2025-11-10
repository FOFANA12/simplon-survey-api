import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { UserRepository } from '@repositories/UserRepository';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { sendWelcomeEmail } from '@helpers/MailHelper';
import { extractSimpleMessage } from '@helpers/CommonHelper';

const repository = new UserRepository();

export class UserController {
 async index(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const users: object[] | PaginationOptionIt = await repository.index(req);
   res.status(StatusCodes.OK).json(users);
  } catch (err) {
   next(err);
  }
 }

 async requirements(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const results = await repository.requirements();
   res.status(StatusCodes.OK).json(results);
  } catch (err) {
   next(err);
  }
 }

 async find(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const mode: string = req.query.mode as string;
   const user: object = await repository.find(id, mode, req);
   res.status(StatusCodes.OK).json({ user: user });
  } catch (err) {
   next(err);
  }
 }

 async create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const { user, password_text } = await repository.create(req);
   await sendWelcomeEmail(user, password_text);
   res.status(StatusCodes.OK).json({ user, message: req.i18n.t('user:user.create_success') });
  } catch (err) {
   next(err);
  }
 }

 async update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const user: object = await repository.update(id, req);
   res.status(StatusCodes.OK).json({ user: user, message: req.i18n.t('user:user.update_success') });
  } catch (err) {
   next(err);
  }
 }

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
