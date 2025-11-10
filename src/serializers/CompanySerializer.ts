import { ICompany } from '@interfaces/companyInterface';

export const CompanySerializer = {
 // Serialization for edit or view
 serialize(entity: ICompany): object {
  return {
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   email: entity.email,
   phone: entity.phone,
   address: entity.address,
   city: entity.city,
   zip_code: entity.zipCode,
   country: entity.country,
   website: entity.website,
   activity: entity.activity,
   number_of_employees: entity.numberOfEmployees,
   status: Boolean(entity.status),
  };
 },

 // Simplified serialization for the list view (table view)
 serializeArrayForList(entities: ICompany[]): object[] {
  return entities.map(entity => ({
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   email: entity.email,
   phone: entity.phone,
   country: entity.country,
   activity: entity.activity,
   status: Boolean(entity.status),
  }));
 },
};