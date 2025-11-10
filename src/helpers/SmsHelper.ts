import i18next from '@settings/i18n';
import { IUser } from '@interfaces/userInterface';

const { INFOBIP_SENDER, APP_NAME, INFOBIP_KEY, INFOBIP_BASE_URL, PREFIX_PHONE } = process.env;

async function sendSms(number: string, text: string): Promise<void> {
 const URL = `${INFOBIP_BASE_URL}/sms/2/text/advanced`;

 const requestBody = {
  messages: [
   {
    from: INFOBIP_SENDER,
    destinations: [
     {
      to: number,
     },
    ],
    text: text,
   },
  ],
 };

 const options = {
  method: 'post',
  body: JSON.stringify(requestBody),
  headers: {
   Authorization: `App ${INFOBIP_KEY}`,
   'Content-Type': 'application/json',
   Accept: 'application/json',
  },
 };

 try {
  await fetch(URL, options);
 } catch (error) {
  /* empty */
 }
}

export async function resetPasswordSms(user: IUser, token: string): Promise<void> {
 await sendSms(`${PREFIX_PHONE}${user.phone}`, i18next.t('sms:reset_password', { token }));
}

export async function welcomeSms(user: IUser, passwordText: string): Promise<void> {
 await sendSms(
  `${PREFIX_PHONE}${user.phone}`,
  i18next.t('sms:welcome_new_registration', { appname: APP_NAME, pass: passwordText }),
 );
}
