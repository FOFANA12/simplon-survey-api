import { NextFunction, Request, Response } from 'express';
import jwt, { JwtPayload, TokenExpiredError } from 'jsonwebtoken';
import { StatusCodes } from 'http-status-codes';
import { generateAccessToken, generateRefreshToken } from '@helpers/AuthHelper';
import { UserSerializer } from '@serializers/UserSerializer';
import moment from 'moment';
import { dateIsExpired } from '@helpers/CommonHelper';
import prisma from '@settings/prisma';
import { IUser } from '@interfaces/userInterface';

const { TOKEN_SECRET, DURATION_REFRESH_TOKEN_IN_MS, DURATION_REFRESH_TOKEN_IN_DAY } = process.env;

export async function verifyAccessToken(req: Request, res: Response, next: NextFunction): Promise<void | boolean> {
 if (!req.headers.authorization) {
  res
   .status(StatusCodes.UNAUTHORIZED)
   .json({ status: StatusCodes.UNAUTHORIZED, message: req.i18n.t('common:jwt.not_found_access_token') });
  return;
 }

 try {
  const token = req.headers.authorization.split(' ')[1];
  const decodedToken = jwt.verify(token, TOKEN_SECRET as string) as JwtPayload;
  const user: IUser = await prisma.user.findUniqueOrThrow({
   where: { id: decodedToken.user.id },
   include: { role: true },
  });
  await prisma.$disconnect();
  req.user = await UserSerializer.serialize(user);
  next();
 } catch (err) {
  if (err instanceof TokenExpiredError) {
   await autoRefreshToken(req, res, next);
  } else {
   res
    .status(StatusCodes.UNAUTHORIZED)
    .json({ status: StatusCodes.UNAUTHORIZED, message: req.i18n.t('common:jwt.invalid_access_token') });
  }
 }
}

export const autoRefreshToken = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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
   await prisma.refreshToken.delete({ where: { token: refreshToken } });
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
  next();
 } catch (err) {
  res
   .status(StatusCodes.UNAUTHORIZED)
   .json({ status: StatusCodes.UNAUTHORIZED, message: req.i18n.t('common:jwt.invalid_refresh_token') });
 }
};
