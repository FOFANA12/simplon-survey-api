import jwt, { Secret } from 'jsonwebtoken';
import { v4 as uuid } from 'uuid';
import speakeasy from 'speakeasy';
import { SafeUser } from '@interfaces/userInterface';

const { TOKEN_SECRET, DURATION_TOKEN_IN_S } = process.env;

export function generateAccessToken(user: SafeUser) {
 return jwt.sign({ user }, TOKEN_SECRET as Secret, { expiresIn: Number(DURATION_TOKEN_IN_S) });
}

export function generateUniqueOTP(): string {
 const secret = speakeasy.generateSecret({ length: 6 }).base32;
 const token = speakeasy.totp({
  secret: secret,
  encoding: 'base32',
 });

 return token;
}

export function generateRefreshToken() {
 return uuid();
}
