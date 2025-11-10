import { S3Client } from '@aws-sdk/client-s3';
const { AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION } = process.env;

const s3Config = new S3Client({
 credentials: {
  accessKeyId: AWS_ACCESS_KEY_ID as string,
  secretAccessKey: AWS_SECRET_ACCESS_KEY as string,
 },
 region: AWS_REGION,
});

export default s3Config;
