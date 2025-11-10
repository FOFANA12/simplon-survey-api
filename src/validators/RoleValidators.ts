import { check, validationResult, ValidationError, Result, param } from 'express-validator';
import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import prisma from '@settings/prisma';
import { laravelErrorFormatter } from '@helpers/CommonHelper';

const MAX_LENGTHS = {
 name: 50,
 description: 100,
};

const validateParamId = [
 param('id')
  .isInt({ min: 1 })
  .withMessage('role:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const existingRole = await prisma.role.findUnique({ where: { id: Number(id) } });
   if (!existingRole) {
    throw new Error('common:not_found_resource');
   }
   return true;
  }),
 (req: Request, res: Response, next: NextFunction) => {
  const errors: Result<ValidationError> = validationResult(req);
  if (!errors.isEmpty()) {
   const error = errors.array({ onlyFirstError: true });
   return res
    .status(StatusCodes.BAD_REQUEST)
    .json({ message: req.i18n.t(error[0].msg), status: StatusCodes.BAD_REQUEST });
  }
  next();
 },
];

const createRequest = [
 check('name')
  .notEmpty()
  .withMessage('role:validation.name.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.name })
  .withMessage('role:validation.name.max_length')
  .custom(async name => {
   const roleExists = await prisma.role.findFirst({
    where: {
     name: {
      equals: name,
      mode: 'insensitive',
     },
    },
   });
   if (roleExists) {
    throw new Error('role:validation.name.exists');
   }
   return true;
  }),
 check('description')
  .optional({ checkFalsy: true, nullable: true })
  .isLength({ max: MAX_LENGTHS.description })
  .withMessage('role:validation.description.max_length'),
 check('permissions')
  .isArray({ min: 1 })
  .withMessage('role:validation.permissions.required')
  .bail()
  .custom(async (permissions, { req }) => {
   const invalidPermissions = [];
   for (const permissionId of permissions) {
    const exists = await prisma.permission.findUnique({ where: { id: permissionId } });
    if (!exists) {
     invalidPermissions.push(permissionId);
    }
   }
   if (invalidPermissions.length > 0) {
    const message = req.i18n.t(
     invalidPermissions.length === 1
      ? 'role:validation.permissions.invalid_singular'
      : 'role:validation.permissions.invalid_plural',
     { count: invalidPermissions.length },
    );
    throw new Error(message);
   }
  }),
 (req: Request, res: Response, next: NextFunction) => {
  const errors: Result<ValidationError> = validationResult(req);
  if (!errors.isEmpty()) {
   return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json(laravelErrorFormatter(errors, req));
  }
  next();
 },
];

const updateRequest = [
 param('id')
  .isInt({ min: 1 })
  .withMessage('role:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const existingRole = await prisma.role.findUnique({ where: { id: Number(id) } });
   if (!existingRole) {
    throw new Error('common:not_found_resource');
   }
   return true;
  }),
 (req: Request, res: Response, next: NextFunction) => {
  const errors: Result<ValidationError> = validationResult(req);
  if (!errors.isEmpty()) {
   const error = errors.array({ onlyFirstError: true });
   return res
    .status(StatusCodes.BAD_REQUEST)
    .json({ message: req.i18n.t(error[0].msg), status: StatusCodes.BAD_REQUEST });
  }
  next();
 },
 check('name')
  .not()
  .isEmpty()
  .withMessage('role:validation.name.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.name })
  .withMessage('role:validation.name.max_length')
  .bail()
  .custom(async (name, { req }) => {
   const validateId: number = req.params?.id as number;
   if (validateId) {
    const typeExists = await prisma.role.findFirst({
     where: {
      name: {
       equals: name,
       mode: 'insensitive',
      },
      id: { not: Number(validateId) },
     },
    });
    if (typeExists) {
     throw new Error('role:validation.name.exists');
    }
   }
   return true;
  }),
 check('description')
  .optional({ checkFalsy: true, nullable: true })
  .isLength({ max: MAX_LENGTHS.description })
  .withMessage('role:validation.description.max_length'),
 check('permissions')
  .isArray({ min: 1 })
  .withMessage('role:validation.permissions.required')
  .bail()
  .custom(async (permissions, { req }) => {
   const invalidPermissions = [];
   for (const permissionId of permissions) {
    const exists = await prisma.permission.findUnique({ where: { id: permissionId } });
    if (!exists) {
     invalidPermissions.push(permissionId);
    }
   }
   if (invalidPermissions.length > 0) {
    const message = req.i18n.t(
     invalidPermissions.length === 1
      ? 'role:validation.permissions.invalid_singular'
      : 'role:validation.permissions.invalid_plural',
     { count: invalidPermissions.length },
    );
    throw new Error(message);
   }
  }),
 (req: Request, res: Response, next: NextFunction) => {
  const errors: Result<ValidationError> = validationResult(req);
  if (!errors.isEmpty()) {
   return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json(laravelErrorFormatter(errors, req));
  }
  next();
 },
];

const validateDeleteIds = [
 check('ids')
  .notEmpty()
  .withMessage('role:validation.delete_ids.required')
  .bail()
  .isArray({ min: 1 })
  .withMessage('role:validation.delete_ids.invalid')
  .bail()
  .custom((ids: any[]) => {
    if (!ids.every(Number.isInteger)) {
     throw new Error('common:array_ids_not_integer');
    }
    return true;
   })
   .bail()
  .custom(async ids => {
   if (ids.length > 0) {
    const existingRoles = await prisma.role.findMany({
     where: { id: { in: ids.map(Number) } },
    });
    if (existingRoles.length !== ids.length) {
     throw new Error(
      ids.length === 1 ? 'common:not_found_delete_resource_one' : 'common:not_found_delete_resource_many',
     );
    }
   }
   return true;
  }),
 (req: Request, res: Response, next: NextFunction) => {
  const errors: Result<ValidationError> = validationResult(req);
  if (!errors.isEmpty()) {
   const error = errors.array({ onlyFirstError: true });
   return res
    .status(StatusCodes.BAD_REQUEST)
    .json({ message: req.i18n.t(error[0].msg), status: StatusCodes.BAD_REQUEST });
  }
  next();
 },
];

export { validateParamId, createRequest, updateRequest, validateDeleteIds };
