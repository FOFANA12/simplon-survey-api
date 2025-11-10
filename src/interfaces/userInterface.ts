import { IRole } from './roleInterface';

export interface IUser {
 id: number;
 uuid: string;
 firstName: string;
 lastName: string;
 phone?: string | null;
 email: string;
 lang: string;
 status: boolean;
 isCompanyMainContact: boolean;
 password?: string | null;
 photo?: string | null;
 resetToken?: string | null;
 resetTokenExpiry?: Date | null;
 userType: string;
 companyUuid?: string | null;
 company?: {
  id: number;
  uuid: string;
  name: string;
  city: string;
  zipCode: string | null;
  country: string;
  activity: string;
  numberOfEmployees: number;
  status: boolean;
 } | null;
 roleUuid?: string | null;
 role?: IRole | null;
 createdAt: Date;
 updatedAt: Date;
 createdBy?: string | null;
 updatedBy?: string | null;
}

export interface SafeUser {
 id: number;
 uuid: string;
 firstName: string;
 lastName: string;
 phone?: string | null;
 email: string | null;
 lang: string;
 status: boolean;
 isCompanyMainContact: boolean;
 userType: string;
 company?: {
  id: number;
  uuid: string;
  name: string;
  city: string;
  zipCode: string | null;
  country: string;
  activity: string;
  numberOfEmployees: number;
  status: boolean;
 } | null;
}
