import { getFileUrl } from '@helpers/CommonHelper';
import { IUser } from '@interfaces/userInterface';

export const ProfileSerializer = {
 async serialize(user: IUser): Promise<object> {
  const photoUrl = user.photo ? await getFileUrl(user.photo) : null;

  return {
   id: user.id,
   uuid: user.uuid,
   firstName: user.firstName,
   lastName: user.lastName,
   phone: user.phone || null,
   email: user.email,
   lang: user.lang,
   status: Boolean(user.status),
   role: user.role?.name || null,
   userType: user.userType,
   company: user.company,
   urlPhoto: photoUrl,
  };
 },
};
