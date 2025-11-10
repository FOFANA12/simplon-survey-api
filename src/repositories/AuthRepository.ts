import { Request } from 'express';
import bcrypt from 'bcrypt';
import { generateUniqueOTP } from '@helpers/AuthHelper';
import { ValidationError } from '@exceptions/ValidationError';
import { StatusCodes } from 'http-status-codes';
import { matchedData } from 'express-validator';
import { SimpleMessageError } from '@exceptions/SimpleMessageError';
import { dateIsExpired, getUserPermissions } from '@helpers/CommonHelper';
import moment from 'moment';
import prisma from '@settings/prisma';
import { SafeUser } from '@interfaces/userInterface';
import { UserSerializer } from '@serializers/UserSerializer';
import { sendResetPasswordEmail } from '@helpers/MailHelper';
import { languages } from '@settings/static-data';
import { ProfileSerializer } from '@serializers/ProfileSerializer';

const { BCRYPT_PASSWORD, SALT_ROUNDS, DURATION_RESET_PWD_TOKEN_IN_MIN } = process.env;

export class AuthRepository {
 async login(req: Request): Promise<SafeUser | null> {
  const { email, password } = matchedData(req);

  const user = await prisma.user.findFirst({ where: { email, status: true }, include: { role: true, company: true } });
  if (user && user.password && bcrypt.compareSync(`${password}${BCRYPT_PASSWORD}`, user.password)) {
   return UserSerializer.serialize(user);
  }

  throw new ValidationError({
   httpCode: StatusCodes.UNPROCESSABLE_ENTITY,
   message: req.i18n.t('auth:pwd_incorrect'),
   field: 'password',
  });
 }

 async forgotPassword(req: Request): Promise<void> {
  const { email } = matchedData(req);

  const user = await prisma.user.findFirst({ where: { email, status: true }, include: { role: true } });
  if (user) {
   const token = generateUniqueOTP();
   const expireAt = moment().add(Number(DURATION_RESET_PWD_TOKEN_IN_MIN), 'minutes').toDate();

   await prisma.user.update({
    where: { id: user.id },
    data: { resetToken: token, resetTokenExpiry: expireAt },
   });

   await sendResetPasswordEmail(user, token);
  }
 }

 async resetPassword(req: Request): Promise<void> {
  const { email, token, password } = matchedData(req);

  const user = await prisma.user.findFirst({
   where: { email, status: true },
   include: { role: true },
  });

  if (!user) {
   throw new SimpleMessageError({
    message: req.i18n.t('auth:validation.user.not_found'),
    httpCode: StatusCodes.NOT_FOUND,
   });
  }

  if (user.resetToken !== token || dateIsExpired(user.resetTokenExpiry)) {
   throw new SimpleMessageError({
    message: req.i18n.t('auth:validation.token.invalid_or_expired'),
    httpCode: StatusCodes.BAD_REQUEST,
   });
  }

  const hashedPassword = bcrypt.hashSync(`${password}${BCRYPT_PASSWORD}`, parseInt(SALT_ROUNDS as string, 10));
  await prisma.user.update({
   where: { id: user.id },
   data: { password: hashedPassword, resetToken: null, resetTokenExpiry: null },
  });
 }

 getProfileRequirements(): { languages: object[] } {
  return { languages };
 }

 async getMyProfile(req: Request): Promise<{ user: object; permissions: string[] }> {
  const user = await prisma.user.findUnique({
   where: { id: req.user?.id },
   include: { role: true, company: true },
  });
  if (!user) {
   throw new Error(req.i18n.t('common:not_found_resource_in_db', { resource: 'User' }));
  }

  const serializedUser = await ProfileSerializer.serialize(user);
  const permissions = await getUserPermissions(user.id);

  return { user: serializedUser, permissions };
 }

 async updateProfile(req: Request): Promise<{ user: object; permissions: string[] }> {
  const user = await prisma.user.findUniqueOrThrow({
   where: { id: req.user?.id },
   include: { role: true, company: true },
  });

  const body = matchedData(req);
  const firstName = body.firstName as string;
  const lastName = body.lastName as string;
  const phone = body.phone as string;
  const email = body.email as string;
  const lang = body.lang as string;
  const passwordText = body.password as string | null;

  const userData: any = {
   firstName,
   lastName,
   email,
   phone,
   lang,
   updatedBy: req.user?.uuid,
  };

  if (passwordText) {
   const hash = bcrypt.hashSync(passwordText + BCRYPT_PASSWORD, parseInt(SALT_ROUNDS as string, 10));
   userData.password = hash;
  }

  const updatedUser = await prisma.user.update({
   where: { id: user.id },
   data: userData,
   include: { role: true, company: true },
  });

  const serializedUser = await ProfileSerializer.serialize(updatedUser);
  const permissions = await getUserPermissions(user.id);

  return { user: { ...serializedUser, role: updatedUser?.role?.name }, permissions };
 }
}
