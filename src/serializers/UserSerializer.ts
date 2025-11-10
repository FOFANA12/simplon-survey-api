import { Request } from 'express';
import { getFileUrl, getLanguageName, Locale } from '@helpers/CommonHelper';
import { IUser, SafeUser } from '@interfaces/userInterface';

export const UserSerializer = {
 async serialize(entity: IUser): Promise<SafeUser> {
  return {
   id: entity.id,
   uuid: entity.uuid,
   firstName: entity.firstName,
   lastName: entity.lastName,
   phone: entity.phone,
   email: entity?.email,
   lang: entity.lang,
   userType: entity.userType,
   status: Boolean(entity.status),
   isCompanyMainContact: Boolean(entity.isCompanyMainContact),
   company: entity.company,
  };
 },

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
   status: Boolean(entity.status),
   role: entity.role?.name,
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
   status: Boolean(entity.status),
   role: entity.roleUuid,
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
   phone: entity.phone,
   lang: getLanguageName(entity.lang, currentLocale),
   role: entity.role?.name,
   status: Boolean(entity.status),
  }));
 },
};
