import { StatusCodes } from 'http-status-codes';

interface ErrorObj {
 httpCode: StatusCodes;
 message: string;
}

export class SimpleMessageError extends Error {
 public httpCode: StatusCodes;

 constructor(args: ErrorObj) {
  super(args.message);

  this.httpCode = args.httpCode;
  this.message = args.message;

  Object.setPrototypeOf(this, new.target.prototype);

  Error.captureStackTrace(this);
 }
}
