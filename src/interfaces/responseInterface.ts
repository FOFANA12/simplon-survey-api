export interface IResponse {
 id: number;
 uuid: string;
 surveyUuid: string;
 survey: {
  id: number;
  uuid: string;
  title: string;
 };
 userUuid: string;
 user: {
  id: number;
  uuid: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
  email: string | null;
 };
 createdAt: Date;
 updatedAt: Date;
}
