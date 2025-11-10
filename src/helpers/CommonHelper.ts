import { Request } from 'express';
import { Result, ValidationError } from 'express-validator';
import moment from 'moment';
import generatePassword from 'generate-password';
import path from 'path';
import fs from 'fs/promises';
import s3Config from '@settings/s3';
import { S3Client, GetObjectCommand, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { UploadedFile } from 'express-fileupload';
import { getLanguages } from '@settings/static-data';
import prisma from '@settings/prisma';

const { PORT, LOCAL_FILE_STORAGE_URL, DEFAULT_UPLOAD_FOLDER, AWS_BUCKET_NAME, NODE_ENV } = process.env;
export type Locale = 'fr' | 'en';

export function formatDate(date: Date, format?: string): string {
 return moment(date).format(format ?? 'YYYY-MM-DD');
}

export function formatUrl(value: string): string {
 return encodeURIComponent(value);
}

export const getLanguageName = (langCode: string, locale: Locale): string => {
 const language = getLanguages(langCode);

 if (language) {
  return language.name[locale] || language.name['en'];
 }

 return langCode;
};

export const getUserPermissions = async (userId: number): Promise<string[]> => {
 const user = await prisma.user.findUnique({
  where: { id: userId },
  include: {
   role: {
    include: {
     rolePermissions: {
      include: {
       permission: {
        select: {
         name: true,
        },
       },
      },
     },
    },
   },
  },
 });

 if (!user || !user.role) throw new Error('User or role not found');

 const permissions = user.role.rolePermissions.map(rolePermission => rolePermission.permission.name);

 return permissions;
};

export function generateSecurePassword(length = 8) {
 const password = generatePassword.generate({
  length,
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: false,
 });
 return password;
}

export function laravelErrorFormatter(
 errors: Result<ValidationError>,
 req: Request,
): { errors: Record<string, string[]> } {
 const groupedErrors: Record<string, string[]> = {};

 errors.array().forEach(error => {
  const param = error.param;
  if (!groupedErrors[param]) {
   groupedErrors[param] = [];
  }

  groupedErrors[param].push(req.i18n.t(error.msg));
 });

 return {
  errors: groupedErrors,
 };
}

export const generateEquipmentAssignmentRequestReference = (id: number): string => {
 if (!id || typeof id !== 'number') {
  throw new Error('Invalid ID provided for Equipment Assignment Request reference generation.');
 }

 const now = new Date();
 const year = now.getFullYear();
 const month = String(now.getMonth() + 1).padStart(2, '0');
 const day = String(now.getDate()).padStart(2, '0');

 return `DAE-${year}-${month}-${day}-${String(id).padStart(3, '0')}`;
};

export const generateMaintenanceScheduleReference = (id: number): string => {
 if (!id || typeof id !== 'number') {
  throw new Error('Invalid ID provided for Maintenance Schedule reference generation.');
 }

 const now = new Date();
 const year = now.getFullYear();
 const month = String(now.getMonth() + 1).padStart(2, '0');
 const day = String(now.getDate()).padStart(2, '0');

 return `MS-${year}-${month}-${day}-${String(id).padStart(3, '0')}`;
};

export const generateMaintenanceInterventionReference = (id: number): string => {
 if (!id || typeof id !== 'number') {
  throw new Error('Invalid ID provided for Maintenance Intervention reference generation.');
 }

 const now = new Date();
 const year = now.getFullYear();
 const month = String(now.getMonth() + 1).padStart(2, '0');
 const day = String(now.getDate()).padStart(2, '0');

 return `MI-${year}-${month}-${day}-${String(id).padStart(3, '0')}`;
};

export function extractSimpleMessage(error: string): string {
 const match = error.match(/Foreign key constraint failed.*/i);
 return match ? match[0] : 'An unexpected error occurred.';
}

export function formatDateTime(
 date: Date,
 locale: string = 'en',
 options: Intl.DateTimeFormatOptions = {
  year: 'numeric',
  month: 'short',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
 },
): string {
 if (!date) return '';

 return new Intl.DateTimeFormat(locale === 'fr' ? 'fr-FR' : 'en-US', options).format(new Date(date));
}

export async function getFileUrl(
 fileId: string,
 folder: string = DEFAULT_UPLOAD_FOLDER as string,
 originalName: string = fileId,
 download: boolean = false,
): Promise<string | null> {
 try {
  if (NODE_ENV === 'development') {
   const uploadFolder = path.join('public', folder);
   const filePath = path.join(uploadFolder, fileId);
   await fs.access(filePath, fs.constants.F_OK);
   return download ? filePath : `${LOCAL_FILE_STORAGE_URL}:${PORT}/${DEFAULT_UPLOAD_FOLDER}/${fileId}`;
  } else if (NODE_ENV === 'production') {
   const s3Client = s3Config as S3Client;
   const params = {
    Bucket: AWS_BUCKET_NAME as string,
    Key: `${folder}/${fileId}`,
   };
   if (download) {
    Object.assign(params, {
     ResponseContentDisposition: `attachment; filename="${originalName}"`,
     ResponseContentType: 'application/octet-stream',
    });
   }
   const command = new GetObjectCommand(params);
   const url = await getSignedUrl(s3Client, command, { expiresIn: 3600 });
   return url;
  }
  return null;
 } catch (err) {
  return null;
 }
}

async function ensureFolderExists(folderPath: string): Promise<void> {
 try {
  await fs.access(folderPath);
 } catch {
  await fs.mkdir(folderPath, { recursive: true });
 }
}

export async function uploadFile(
 uploadedFile: UploadedFile,
 newFileName: string,
 folder: string = DEFAULT_UPLOAD_FOLDER as string,
): Promise<void> {
 try {
  if (!uploadedFile) {
   throw new Error('No file provided for upload.');
  }

  if (NODE_ENV === 'development') {
   const uploadFolder = path.resolve('public', folder);

   // Ensure the folder exists or create it
   await ensureFolderExists(uploadFolder);

   // Move the file to the target folder
   const filePath = path.join(uploadFolder, newFileName);
   await uploadedFile.mv(filePath);
   return;
  } else if (NODE_ENV === 'production') {
   const s3Key = `${folder}/${newFileName}`;
   const params = {
    Bucket: AWS_BUCKET_NAME as string,
    Key: s3Key,
    Body: uploadedFile.data,
    ContentType: uploadedFile.mimetype,
   };

   await s3Config.send(new PutObjectCommand(params));
   return;
  }

  throw new Error('Unsupported environment configuration.');
 } catch (err) {
  console.error(`Error uploading file : ${err}`);
 }
}

export async function deleteFile(fileId: string, folder: string = 'uploads'): Promise<void> {
 try {
  if (NODE_ENV === 'development') {
   const filePath = path.join('public', folder);
   await fs.access(path.join(filePath, fileId));
   await fs.unlink(path.join(filePath, fileId));
  } else if (NODE_ENV === 'production') {
   const params = {
    Bucket: AWS_BUCKET_NAME as string,
    Key: `${folder}/${fileId}`,
   };
   await s3Config.send(new DeleteObjectCommand(params));
  }
 } catch (err) {}
}

export function currencyFormatter(valeur: number, currencyCode?: string) {
 if (currencyCode) {
  const symbol = currencyCode.slice(0, 3).toUpperCase();
  return new Intl.NumberFormat(undefined, {
   style: 'currency',
   currency: symbol,
   currencyDisplay: 'symbol',
  }).format(valeur);
 }
 return valeur;
}

export function dateIsExpired(expireAt?: Date | null): boolean {
 const currentDate = new Date();

 if (expireAt === null || expireAt === undefined || expireAt < currentDate) {
  return true;
 }

 return false;
}
