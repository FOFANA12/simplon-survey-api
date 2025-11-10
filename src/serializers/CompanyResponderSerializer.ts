import { Request } from 'express';
import { getLanguageName, Locale } from '@helpers/CommonHelper';
import { IUser } from '@interfaces/userInterface';

export const CompanyResponderSerializer = {
 // General serialization for detailed views (find/show)
 serializeForView(entity: IUser, req: Request): object {
  const currentLocale: Locale = ['fr', 'en'].includes(req.language) ? (req.language as Locale) : 'en';

  return {
   id: entity.id,
   uuid: entity.uuid,
   first_name: entity.firstName,
   last_name: entity.lastName,
   phone: entity.phone,
   email: entity.email,
   lang: getLanguageName(entity.lang, currentLocale),
   company: entity.company?.name,
   status: Boolean(entity.status),
  };
 },

 // Serialization for the edit view (returns only the language code)
 serializeForEdit(entity: IUser): object {
  return {
   id: entity.id,
   uuid: entity.uuid,
   first_name: entity.firstName,
   last_name: entity.lastName,
   phone: entity.phone,
   email: entity.email,
   lang: entity.lang,
   company: entity.companyUuid,
   status: Boolean(entity.status),
  };
 },

 // Simplified serialization for the table view
 serializeArrayForList(entities: IUser[], req: Request): object[] {
  const currentLocale: Locale = ['fr', 'en'].includes(req.language) ? (req.language as Locale) : 'en';

  return entities.map(entity => ({
   id: entity.id,
   uuid: entity.uuid,
   firstName: entity.firstName,
   lastName: entity.lastName,
   email: entity.email,
   company: entity.company?.name,
   lang: getLanguageName(entity.lang, currentLocale),
   status: Boolean(entity.status),
  }));
 },
};
