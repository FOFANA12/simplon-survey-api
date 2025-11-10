import { IRole } from '@interfaces/roleInterface';

export const RoleSerializer = {
 // General serialization for detailed views (find/show)
 serializeForView(entity: IRole): object {
  return {
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   description: entity.description,
   permissions: entity.rolePermissions ? entity.rolePermissions.map(rp => rp.permission.id) : [],
  };
 },

 // Serialization for the edit view (returns only necessary details)
 serializeForEdit(entity: IRole): object {
  return {
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   description: entity.description,
   permissions: entity.rolePermissions ? entity.rolePermissions.map(rp => rp.permission.id) : [],
  };
 },

 // Simplified serialization for the list view (table view)
 serializeArrayForList(entities: IRole[]): object[] {
  return entities.map(entity => ({
   id: entity.id,
   uuid: entity.uuid,
   name: entity.name,
   description: entity.description,
  }));
 },
};
