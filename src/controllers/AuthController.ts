import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { generateAccessToken, generateRefreshToken } from '@helpers/AuthHelper';
import moment from 'moment';
import { AuthRepository } from '@repositories/AuthRepository';
import { IUser, SafeUser } from '@interfaces/userInterface';
import prisma from '@settings/prisma';
import { dateIsExpired, getUserPermissions } from '@helpers/CommonHelper';
import { UserSerializer } from '@serializers/UserSerializer';

const repository = new AuthRepository();
const { DURATION_REFRESH_TOKEN_IN_DAY, DURATION_REFRESH_TOKEN_IN_MS } = process.env;

export class AuthUserController {
 async login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const user: SafeUser | null = await repository.login(req);

   if (user != null) {
    const accessToken: string = generateAccessToken(user);
    const refreshToken: string = generateRefreshToken();
    const expireAt = moment().add(Number(DURATION_REFRESH_TOKEN_IN_DAY), 'days').toDate();

    // Create a new token
    await prisma.refreshToken.create({
     data: {
      userId: user.id,
      token: refreshToken,
      expireAt: expireAt,
     },
    });

    // Set the refresh token in a cookie
    res.cookie('refresh_token', refreshToken, {
     httpOnly: true,
     maxAge: Number(DURATION_REFRESH_TOKEN_IN_MS),
     sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
     secure: process.env.NODE_ENV === 'production',
    });

    const permissions = await getUserPermissions(user.id);

    await prisma.$disconnect();
    res.status(StatusCodes.OK).json({ user: { ...user, permissions }, token: accessToken });
   }
  } catch (err) {
   next(err);
  }
 }

 async forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   await repository.forgotPassword(req);
   res.status(StatusCodes.OK).json({
    message: req.i18n.t('auth:email_reset_sent'),
   });
  } catch (err) {
    console.log(err);
   next(err);
  }
 }

 async resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   await repository.resetPassword(req);
   res.status(StatusCodes.OK).json({ message: req.i18n.t('auth:reset_success') });
  } catch (err) {
   next(err);
  }
 }

 async refreshToken(req: Request, res: Response, next: NextFunction): Promise<void> {
  const refreshToken = req.cookies.refresh_token;
  if (!refreshToken) {
   res
    .status(StatusCodes.UNAUTHORIZED)
    .json({ status: StatusCodes.UNAUTHORIZED, message: req.i18n.t('common:jwt.not_found_refresh_token') });
   return;
  }

  try {
   const existingRefreshToken = await prisma.refreshToken.findFirst({ where: { token: refreshToken } });
   if (!existingRefreshToken || dateIsExpired(existingRefreshToken.expireAt)) {
    if (existingRefreshToken) {
     await prisma.refreshToken.delete({ where: { token: existingRefreshToken.token } });
    }

    res
     .status(StatusCodes.UNAUTHORIZED)
     .json({ status: StatusCodes.UNAUTHORIZED, message: req.i18n.t('common:jwt.not_found_refresh_token') });
    return;
   }

   const user: IUser = await prisma.user.findUniqueOrThrow({
    where: { id: existingRefreshToken?.userId },
    include: { role: true },
   });
   const userSerialized = await UserSerializer.serialize(user);
   req.user = userSerialized;

   // Generate new access and refresh tokens
   const newAccessToken = generateAccessToken(userSerialized);
   const newRefreshToken = generateRefreshToken();
   const expireAt = moment().add(Number(DURATION_REFRESH_TOKEN_IN_DAY), 'days').toDate();

   if (existingRefreshToken) {
    await prisma.refreshToken.delete({
     where: { token: refreshToken },
    });
   }

   await prisma.refreshToken.create({
    data: { token: newRefreshToken, userId: user.id, expireAt: expireAt },
   });

   await prisma.$disconnect();

   // Set the refresh token in a cookie
   res.cookie('refresh_token', newRefreshToken, {
    httpOnly: true,
    maxAge: Number(DURATION_REFRESH_TOKEN_IN_MS),
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    secure: process.env.NODE_ENV === 'production',
   });

   // Send the new access token in the response
   res.setHeader('Authorization', `Bearer ${newAccessToken}`);
   req.headers['authorization'] = `Bearer ${newAccessToken}`;

   const permissions = await getUserPermissions(user.id);
   res.status(StatusCodes.OK).json({ user: { ...user, permissions }, token: newAccessToken });
  } catch (err) {
   res
    .status(StatusCodes.UNAUTHORIZED)
    .json({ status: StatusCodes.UNAUTHORIZED, message: req.i18n.t('common:jwt.invalid_refresh_token') });
  }
 }

 async getProfileRequirements(req: Request, res: Response): Promise<void> {
  const results = repository.getProfileRequirements();
  res.status(StatusCodes.OK).json(results);
 }

 async getMyProfile(req: Request, res: Response): Promise<void> {
  const { user, permissions } = await repository.getMyProfile(req);
  res.status(StatusCodes.OK).json({ user: { ...user, permissions } });
 }

 async updateProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const { user, permissions } = await repository.updateProfile(req);

   res
    .status(StatusCodes.OK)
    .json({ user: { ...user, permissions }, message: req.i18n.t('auth:profile_update_success') });
  } catch (err) {
   next(err);
  }
 }

 async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
  const refreshToken = req.cookies.refresh_token;
  res.clearCookie('refresh_token');

  try {
   if (refreshToken) {
    await prisma.refreshToken.delete({
     where: { token: refreshToken },
    });
   }

   res.status(StatusCodes.OK).json({ message: req.i18n.t('auth:logout_success') });
  } catch (err) {
   next(err);
  }
 }
}
