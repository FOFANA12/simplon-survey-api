import { Request, Response, NextFunction } from 'express';
import { AppError } from '../exceptions/AppError';
import { StatusCodes } from 'http-status-codes';
import { ValidationError } from '../exceptions/ValidationError';
import { SimpleMessageError } from '../exceptions/SimpleMessageError';

const ErrorHandler = (
 err: AppError | ValidationError | SimpleMessageError | Error,
 _req: Request,
 res: Response,
 _next: NextFunction,
): void => {
 let errStatus: number;
 let errMsg: string;

 if (err instanceof AppError) {
  errStatus = err.httpCode;
  errMsg = err.message;
  res.status(errStatus).json(errMsg);
 } else if (err instanceof ValidationError) {
  const groupedErrors: Record<string, string[]> = {};
  if (!groupedErrors[err.field]) {
   groupedErrors[err.field] = [];
  }
  groupedErrors[err.field].push(err.message);
  const error = { errors: groupedErrors };
  res.status(err.httpCode).json(error);
 } else if (err instanceof SimpleMessageError) {
  res.status(err.httpCode).json({ message: err.message, status: err.httpCode });
 } else if (err instanceof Error && err.message === '404 Not Found') {
  errStatus = StatusCodes.NOT_FOUND;
  res.status(errStatus).json({ message: err.message, status: errStatus });
 } else {
  errStatus = StatusCodes.INTERNAL_SERVER_ERROR;
  res.status(errStatus).json({ message: err.message, status: errStatus });
 }
};

export default ErrorHandler;
