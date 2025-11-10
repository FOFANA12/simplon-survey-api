export const languages: { code: string; name: { fr: string; en: string } }[] = [
 { code: 'fr', name: { fr: 'Français', en: 'French' } },
 { code: 'en', name: { fr: 'Anglais', en: 'English' } },
];

export function getLanguages(code: string) {
 return languages.find(language => language.code === code) || null;
}
export const surveyStatuses: {
 code: string;
 name: { fr: string; en: string };
 color: string;
}[] = [
 {
  code: 'DRAFT',
  name: { fr: 'Brouillon', en: 'Draft' },
  color: '#FFC107',
 },
 {
  code: 'PUBLISHED',
  name: { fr: 'Publié', en: 'Published' },
  color: '#28A745',
 },
 {
  code: 'CLOSED',
  name: { fr: 'Fermé', en: 'Closed' },
  color: '#DC3545',
 },
];

export function getSurveyStatus(code: string) {
 return surveyStatuses.find(item => item.code === code) || null;
}

export function getSurveyStatusByLang(
 code: string,
 lang: 'fr' | 'en',
): { code: string; name: string; color: string } | null {
 const status = getSurveyStatus(code);
 return status ? { code: status.code, name: status.name[lang], color: status.color } : null;
}
