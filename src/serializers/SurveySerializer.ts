import { formatDateTime, Locale } from '@helpers/CommonHelper';
import { ISurvey } from '@interfaces/surveyInterface';
import { getSurveyStatusByLang } from '@settings/static-data';
import { Request } from 'express';

const option: Intl.DateTimeFormatOptions = {
 year: 'numeric',
 month: 'short',
 day: '2-digit',
 hour12: false,
};

export const SurveySerializer = {
 // Serialization for edit or detailed view
 serialize(entity: ISurvey, req: Request): object {
  const currentLocale: Locale = ['fr', 'en'].includes(req.language) ? (req.language as Locale) : 'en';

  return {
   id: entity.id,
   uuid: entity.uuid,
   title: entity.title,
   description: entity.description,
   status: getSurveyStatusByLang(entity.status, currentLocale),
   createdAt: entity.createdAt.toISOString(),
   sections: entity.sections?.map(section => ({
    id: section.id,
    uuid: section.uuid,
    title: section.title,
    questions: section.questions?.map(question => ({
     id: question.id,
     uuid: question.uuid,
     title: question.title,
     type: question.type,
     isRequired: question.isRequired,
     maxRating: question.maxRating || null,
     trueLabel: question.trueLabel || null,
     falseLabel: question.falseLabel || null,
     sliderMin: question.sliderMin || null,
     sliderMax: question.sliderMax || null,
     options: question.options?.map(option => ({
      id: option.id,
      uuid: option.uuid,
      value: option.value,
      position: option.position,
     })),
    })),
   })),
  };
 },

 // Simplified serialization for the list view (table view)
 serializeArrayForList(entities: ISurvey[], req: Request): object[] {
  const currentLocale: Locale = ['fr', 'en'].includes(req.language) ? (req.language as Locale) : 'en';

  return entities.map(entity => ({
   id: entity.id,
   uuid: entity.uuid,
   title: entity.title,
   company: entity.company?.name,
   status: getSurveyStatusByLang(entity.status, currentLocale),
   createdAt: formatDateTime(entity.createdAt, currentLocale, option),
  }));
 },
};
