import i18next from 'i18next';

i18next.init({
 lng: 'fr',
 fallbackLng: 'fr',
 resources: {
  fr: {
   auth: require('@translations/fr/auth.json'),
   common: require('@translations/fr/common.json'),
   company: require('@translations/fr/company.json'),
   exception: require('@translations/fr/exception.json'),
   mail: require('@translations/fr/mail.json'),
   role: require('@translations/fr/role.json'),
   user: require('@translations/fr/user.json'),
  },
  en: {
   auth: require('@translations/en/auth.json'),
   common: require('@translations/en/common.json'),
   company: require('@translations/en/company.json'),
   exception: require('@translations/en/exception.json'),
   mail: require('@translations/en/mail.json'),
   role: require('@translations/en/role.json'),
   user: require('@translations/en/user.json'),
  },
 },
});

export default i18next;
