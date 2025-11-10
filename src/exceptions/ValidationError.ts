import { StatusCodes } from 'http-status-codes';

interface ErrorObj {
 httpCode: StatusCodes;
 message: string;
 field: string;
}

export class ValidationError extends Error {
 public httpCode: StatusCodes;
 public field: string;

 constructor(args: ErrorObj) {
  super(args.message);

  this.httpCode = args.httpCode;
  this.field = args.field;
  this.message = args.message;

  Object.setPrototypeOf(this, new.target.prototype);

  Error.captureStackTrace(this);
 }
}
