export interface ICompany {
  id: number;
  uuid: string;
  name: string;
  email: string | null;
  phone: string;
  address: string;
  city: string;
  zipCode: string | null;
  country: string;
  website: string | null;
  activity: string;
  numberOfEmployees: number;
  status: boolean;
  createdBy?: string | null;
  updatedBy?: string | null; 
  createdAt: Date;
  updatedAt: Date; 
}