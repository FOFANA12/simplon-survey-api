import nodemailer, { Transporter } from 'nodemailer';
const { MAIL_USERNAME, MAIL_PASSWORD, MAIL_SERVICE, MAIL_SECURE, MAIL_HOST, MAIL_PORT, NODE_ENV } = process.env;

let mailerConfig: Transporter;

if (NODE_ENV === 'production') {
 mailerConfig = nodemailer.createTransport({
  service: MAIL_SERVICE,
  host: MAIL_HOST,
  port: Number(MAIL_PORT),
  secure: MAIL_SECURE === 'true' ? true : false,
  auth: {
   user: MAIL_USERNAME,
   pass: MAIL_PASSWORD,
  },
 });
} else {
 mailerConfig = nodemailer.createTransport({
  service: MAIL_SERVICE,
  host: MAIL_HOST,
  port: Number(MAIL_PORT),
  secure: MAIL_SECURE === 'true' ? true : false,
 });
}

export default mailerConfig;
