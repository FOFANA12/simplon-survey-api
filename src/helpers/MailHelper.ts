import nodemailer from 'nodemailer';
import hbs from 'nodemailer-express-handlebars';
import i18next from '@settings/i18n';
import { formatDate, formatUrl } from './CommonHelper';
import mailerConfig from '@settings/nodemailer';
import fs from 'fs';
import { IUser, SafeUser } from '@interfaces/userInterface';
import path from 'path';

const {
 BACK_URL,
 APP_DEVELOPER,
 FRONT_RESET_PWD_URL,
 DURATION_RESET_PWD_TOKEN_IN_MIN,
 FRONT_URL,
 APP_NAME,
 MAIL_FROM_ADDRESS,
} = process.env;

// Common email configuration settings
const emailViewEngineConfig = {
 extname: '.hbs',
 layoutsDir: 'views/layouts',
 partialsDir: 'views/includes',
 defaultLayout: 'mail',
 helpers: {
  formatDate,
  formatUrl,
 },
};

const emailViewConfig = (lang: string) => ({
 viewEngine: emailViewEngineConfig,
 viewPath: `views/${lang}`,
 extName: '.hbs',
});

// Configure Handlebars for Nodemailer
function configureTemplateEngine(lang: string) {
 mailerConfig.use('compile', hbs(emailViewConfig(lang)));
}

/**
 * Sends a password reset email to the user.
 *
 * @param user - The user object containing the email and other details.
 * @param token - The token to be used in the reset URL.
 */
export async function sendResetPasswordEmail(user: IUser, token: string): Promise<void> {
 const lang = user.lang || 'en';
 configureTemplateEngine(lang);

 const logoUrl = `${BACK_URL}/images/logo.png`;
 if (user.email) {
  const mailOptions: nodemailer.SendMailOptions & hbs.TemplateOptions = {
   from: MAIL_FROM_ADDRESS,
   to: user.email,
   subject: i18next.t('mail:reset_password.sujet'),
   template: 'user-password-reset',
   context: {
    user,
    date: new Date(),
    expiration_time: DURATION_RESET_PWD_TOKEN_IN_MIN,
    reset_url: FRONT_RESET_PWD_URL,
    app_name: APP_NAME,
    app_developer: APP_DEVELOPER,
    logoUrl,
    token,
   },
  };

  await mailerConfig.sendMail(mailOptions);
 }
}

/**
 * Sends a welcome email to the user with their account details.
 *
 * @param user - The user object containing the email and other details.
 * @param passwordText - The plaintext password to include in the email.
 */
export async function sendWelcomeEmail(user: SafeUser, passwordText: string): Promise<void> {
 if (user.email) {
  const lang = user.lang || 'en';
  configureTemplateEngine(lang);

  const logoUrl = `${BACK_URL}/images/logo.png`;
  const mailOptions: nodemailer.SendMailOptions & hbs.TemplateOptions = {
   from: MAIL_FROM_ADDRESS,
   to: user.email,
   subject: i18next.t('mail:welcome.sujet', { name: APP_NAME }),
   template: 'user-welcome',
   context: {
    user,
    date: new Date(),
    app_name: APP_NAME,
    front_url: FRONT_URL,
    passwordText,
    logoUrl,
   },
  };

  await mailerConfig.sendMail(mailOptions);
 }
}
