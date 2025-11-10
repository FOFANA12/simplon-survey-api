import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { RoleRepository } from '@repositories/RoleRepository';
import { extractSimpleMessage } from '@helpers/CommonHelper';

const repository = new RoleRepository();

export class RoleController {
 async index(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const roles: object[] | PaginationOptionIt = await repository.index(req);
   res.status(StatusCodes.OK).json(roles);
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
   const role: object = await repository.find(id, mode);
   res.status(StatusCodes.OK).json({ role });
  } catch (err) {
   next(err);
  }
 }

 async create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const role: object = await repository.create(req);
   res.status(StatusCodes.OK).json({ role, message: req.i18n.t('role:create_success') });
  } catch (err) {
   next(err);
  }
 }

 async update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const role: object = await repository.update(id, req);
   res.status(StatusCodes.OK).json({ role, message: req.i18n.t('role:update_success') });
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
