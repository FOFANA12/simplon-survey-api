import { ISection } from "./sectionInterface";

export interface ISurvey {
 id: number;
 uuid: string;
 title: string;
 description?: string | null;
 companyUuid: string | null;
 company?: {
  id: number;
  uuid: string;
  name: string;
  email: string | null;
  phone: string;
 };
 status: string;
 createdBy?: string | null;
 updatedBy?: string | null;
 createdAt: Date;
 updatedAt: Date;
 sections?: ISection[];
}
