import { StatusCodes } from 'http-status-codes';

interface ErrorObj {
 httpCode: StatusCodes;
 description: string;
}

export class AppError extends Error {
 public httpCode: StatusCodes;

 constructor(args: ErrorObj) {
  super(args.description);
  this.httpCode = args.httpCode;
 }
}
