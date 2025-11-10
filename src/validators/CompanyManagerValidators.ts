import { check, validationResult, ValidationError, Result, param } from 'express-validator';
import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import prisma from '@settings/prisma';
import { laravelErrorFormatter } from '@helpers/CommonHelper';
import { languages } from '@settings/static-data';

const MAX_LENGTHS = {
 firstName: 100,
 lastName: 100,
 phone: 20,
 email: 100,
 password: 255,
};

const validateParamId = [
 param('id')
  .isInt({ min: 1 })
  .withMessage('user:validation.company_manager.param_id.invalid')
  .bail()
  .custom(async (id: number) => {
   const managerExists = await prisma.user.findFirst({ where: { id: Number(id), userType: "COMPANY_MANAGER" } });
   if (!managerExists) {
    throw new Error('common:not_found_resource');
   }
   return true;
  }),
 (req: Request, res: Response, next: NextFunction): void => {
  const errors: Result<ValidationError> = validationResult(req);
  if (!errors.isEmpty()) {
   const error = errors.array({ onlyFirstError: true });
   res.status(StatusCodes.BAD_REQUEST).json({ message: req.i18n.t(error[0].msg), status: StatusCodes.BAD_REQUEST });
   return;
  }
  next();
 },
];

const baseRequest = [
 check('first_name')
  .notEmpty()
  .withMessage('user:validation.first_name.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.firstName })
  .withMessage('user:validation.first_name.max_length'),
 check('last_name')
  .notEmpty()
  .withMessage('user:validation.last_name.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.lastName })
  .withMessage('user:validation.last_name.max_length'),
 check('company')
  .notEmpty()
  .withMessage('user:validation.company.required')
  .bail()
  .custom(async (companyUuid: string) => {
   const companyExists = await prisma.company.findFirst({
    where: { uuid: companyUuid },
   });
   if (!companyExists) {
    throw new Error('user:validation.company.not_found');
   }
   return true;
  }),
 check('lang')
  .not()
  .isEmpty()
  .withMessage('user:validation.lang.required')
  .bail()
  .custom(lang => {
   const langExists = languages.some(language => language.code === lang);
   if (!langExists) {
    throw new Error('user:validation.lang.not_found');
   }
   return true;
  }),
 check('password')
  .optional({ checkFalsy: true, nullable: true })
  .isLength({ min: MAX_LENGTHS.password })
  .withMessage('user:validation.password.min_length'),
 check('password_confirm').custom((value, { req }) => {
  const { password } = req.body;
  if (password && password !== value) {
   throw new Error('user:validation.password_confirm.not_match');
  }
  return true;
 }),
];

const createRequest = [
 check('phone')
  .optional({ checkFalsy: true })
  .isLength({ max: MAX_LENGTHS.phone })
  .withMessage('user:validation.phone.max_length')
  .bail()
  .custom(async (phone: string) => {
   const phoneExists = await prisma.user.findFirst({
    where: { phone: { equals: phone, mode: 'insensitive' } },
   });
   if (phoneExists) {
    throw new Error('user:validation.phone.exists');
   }
   return true;
  }),
 check('email')
  .notEmpty()
  .withMessage('user:validation.email.required')
  .bail()
  .isEmail()
  .withMessage('user:validation.email.invalid')
  .bail()
  .isLength({ max: MAX_LENGTHS.email })
  .withMessage('user:validation.email.max_length')
  .bail()
  .custom(async (email: string) => {
   const emailExists = await prisma.user.findFirst({
    where: { email: { equals: email, mode: 'insensitive' } },
   });
   if (emailExists) {
    throw new Error('user:validation.email.exists');
   }
   return true;
  }),
 ...baseRequest,
 (req: Request, res: Response, next: NextFunction): void => {
  const errors: Result<ValidationError> = validationResult(req);
  if (!errors.isEmpty()) {
   res.status(StatusCodes.UNPROCESSABLE_ENTITY).json(laravelErrorFormatter(errors, req));
   return;
  }
  next();
 },
];

const updateRequest = [
 param('id')
  .isInt({ min: 1 })
  .withMessage('user:validation.company_manager.param_id.invalid')
  .bail()
  .custom(async (id: number) => {
   const managerExists = await prisma.user.findFirst({ where: { id: Number(id), userType: "COMPANY_MANAGER" } });
   if (!managerExists) {
    throw new Error('common:not_found_resource');
   }
   return true;
  }),
 check('phone')
  .optional({ checkFalsy: true })
  .isLength({ max: MAX_LENGTHS.phone })
  .withMessage('user:validation.phone.max_length')
  .bail()
  .custom(async (phone, { req }) => {
   const validateId: number = req.params?.id as number;
   if (validateId) {
    const phoneExists = await prisma.user.findFirst({
     where: { phone: { equals: phone, mode: 'insensitive' }, id: { not: Number(validateId) } },
    });
    if (phoneExists) {
     throw new Error('user:validation.phone.exists');
    }
   }
   return true;
  }),
 check('email')
  .notEmpty()
  .withMessage('user:validation.email.required')
  .bail()
  .isEmail()
  .withMessage('user:validation.email.invalid')
  .bail()
  .isLength({ max: MAX_LENGTHS.email })
  .withMessage('user:validation.email.max_length')
  .bail()
  .custom(async (email, { req }) => {
   const validateId: number = req.params?.id as number;
   if (validateId) {
    const emailExists = await prisma.user.findFirst({
     where: { email: { equals: email, mode: 'insensitive' }, id: { not: Number(validateId) } },
    });
    if (emailExists) {
     throw new Error('company:validation.email.exists');
    }
   }
   return true;
  }),
 ...baseRequest,
 (req: Request, res: Response, next: NextFunction): void => {
  const errors: Result<ValidationError> = validationResult(req);
  if (!errors.isEmpty()) {
   res.status(StatusCodes.UNPROCESSABLE_ENTITY).json(laravelErrorFormatter(errors, req));
   return;
  }
  next();
 },
];

const validateDeleteIds = [
 check('ids')
  .notEmpty()
  .withMessage('user:validation.company_manager.delete_ids.required')
  .bail()
  .isArray({ min: 1 })
  .withMessage('user:validation.company_manager.delete_ids.invalid')
  .bail()
  .custom((ids: any[]) => {
   if (!ids.every(Number.isInteger)) {
    throw new Error('common:array_ids_not_integer');
   }
   return true;
  })
  .bail()
  .custom(async (ids: number[]) => {
   const existingUsers = await prisma.user.findMany({
    where: { id: { in: ids }, userType: "COMPANY_MANAGER" },
   });
   if (existingUsers.length !== ids.length) {
    throw new Error(
     ids.length === 1 ? 'common:not_found_delete_resource_one' : 'common:not_found_delete_resource_many',
    );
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
