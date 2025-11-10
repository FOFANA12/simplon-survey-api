import { IUserSerialized } from '@interfaces/userInterface';
import { TFunction } from 'i18next';

declare global {
 namespace Express {
  interface Request {
   user?: IUserSerialized;
   i18n: {
    t: TFunction;
    changeLanguage: (lng: string) => Promise<void>;
   };
  }

  interface JwtPayload {
   user;
  }
 }
}
