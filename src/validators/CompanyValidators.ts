import { check, validationResult, ValidationError, Result, param } from 'express-validator';
import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { laravelErrorFormatter } from '@helpers/CommonHelper';
import prisma from '@settings/prisma';

const MAX_LENGTHS = {
 name: 100,
 email: 100,
 phone: 20,
 address: 255,
 city: 100,
 zipCode: 20,
 country: 100,
 website: 255,
 activity: 100,
};

const validateParamId = [
 param('id')
  .isInt({ min: 1 })
  .withMessage('company:validation.param_id.invalid')
  .bail()
  .custom(async (id: number) => {
   const companyExists = await prisma.company.findFirst({ where: { id: Number(id) } });
   if (!companyExists) {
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
 check('address')
  .notEmpty()
  .withMessage('company:validation.address.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.address })
  .withMessage('company:validation.address.max_length'),
 check('city')
  .notEmpty()
  .withMessage('company:validation.city.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.city })
  .withMessage('company:validation.city.max_length'),
 check('zip_code')
  .optional({ checkFalsy: true })
  .isLength({ max: MAX_LENGTHS.zipCode })
  .withMessage('company:validation.zip_code.max_length'),
 check('country')
  .notEmpty()
  .withMessage('company:validation.country.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.country })
  .withMessage('company:validation.country.max_length'),
 check('website')
  .optional({ checkFalsy: true })
  .isLength({ max: MAX_LENGTHS.website })
  .withMessage('company:validation.website.max_length'),
 check('activity')
  .notEmpty()
  .withMessage('company:validation.activity.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.activity })
  .withMessage('company:validation.activity.max_length'),
 check('number_of_employees')
  .notEmpty()
  .withMessage('company:validation.number_of_employees.required')
  .bail()
  .isInt({ min: 1 })
  .withMessage('company:validation.number_of_employees.invalid'),
];

const createRequest = [
 check('name')
  .notEmpty()
  .withMessage('company:validation.name.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.name })
  .withMessage('company:validation.name.max_length')
  .bail()
  .custom(async name => {
   const nameExists = await prisma.company.findFirst({
    where: { name: { equals: name, mode: 'insensitive' } },
   });

   if (nameExists) {
    throw new Error('company:validation.name.exists');
   }
   return true;
  }),
 check('email')
  .optional({ checkFalsy: true })
  .isEmail()
  .withMessage('company:validation.email.invalid')
  .bail()
  .isLength({ max: MAX_LENGTHS.email })
  .withMessage('company:validation.email.max_length')
  .bail()
  .custom(async email => {
   const emailExists = await prisma.company.findFirst({
    where: { email: { equals: email, mode: 'insensitive' } },
   });
   if (emailExists) {
    throw new Error('company:validation.email.exists');
   }
   return true;
  }),
 check('phone')
  .notEmpty()
  .withMessage('company:validation.phone.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.phone })
  .withMessage('company:validation.phone.max_length')
  .custom(async phone => {
   const phoneExists = await prisma.company.findFirst({
    where: { phone: { equals: phone, mode: 'insensitive' } },
   });
   if (phoneExists) {
    throw new Error('company:validation.phone.exists');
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
  .withMessage('company:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const companyExists = await prisma.company.findFirst({ where: { id: Number(id) } });
   if (!companyExists) {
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
 check('name')
  .notEmpty()
  .withMessage('company:validation.name.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.name })
  .withMessage('company:validation.name.max_length')
  .bail()
  .custom(async (name, { req }) => {
   const validateId: number = req.params?.id as number;
   if (validateId) {
    const nameExists = await prisma.company.findFirst({
     where: { name: { equals: name, mode: 'insensitive' }, id: { not: Number(validateId) } },
    });
    if (nameExists) {
     throw new Error('machine:validation.reference.exists');
    }
   }
   return true;
  }),
 check('email')
  .optional({ checkFalsy: true })
  .isEmail()
  .withMessage('company:validation.email.invalid')
  .bail()
  .isLength({ max: MAX_LENGTHS.email })
  .withMessage('company:validation.email.max_length')
  .bail()
  .custom(async (email, { req }) => {
   const validateId: number = req.params?.id as number;
   if (validateId) {
    const emailExists = await prisma.company.findFirst({
     where: { email: { equals: email, mode: 'insensitive' }, id: { not: Number(validateId) } },
    });
    if (emailExists) {
     throw new Error('company:validation.email.exists');
    }
   }
   return true;
  }),
 check('phone')
  .notEmpty()
  .withMessage('company:validation.phone.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.phone })
  .withMessage('company:validation.phone.max_length')
  .custom(async (phone, { req }) => {
   const validateId: number = req.params?.id as number;
   if (validateId) {
    const phoneExists = await prisma.company.findFirst({
     where: { phone: { equals: phone, mode: 'insensitive' }, id: { not: Number(validateId) } },
    });
    if (phoneExists) {
     throw new Error('company:validation.phone.exists');
    }
   }
   return true;
  }),
 ...baseRequest,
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
  .withMessage('company:validation.delete_ids.required')
  .bail()
  .isArray({ min: 1 })
  .withMessage('company:validation.delete_ids.invalid')
  .bail()
  .custom((ids: any[]) => {
   if (!ids.every(Number.isInteger)) {
    throw new Error('common:array_ids_not_integer');
   }
   return true;
  })
  .bail()
  .custom(async ids => {
   const existingCompanies = await prisma.company.findMany({
    where: { id: { in: ids.map(Number) } },
   });
   if (existingCompanies.length !== ids.length) {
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
   return res.status(StatusCodes.BAD_REQUEST).json({
    message: req.i18n.t(error[0].msg),
    status: StatusCodes.BAD_REQUEST,
   });
  }
  next();
 },
];

export { validateParamId, createRequest, updateRequest, validateDeleteIds };
