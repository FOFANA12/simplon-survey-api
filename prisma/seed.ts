import { PrismaClient, QuestionType } from '@prisma/client';
import { faker } from '@faker-js/faker';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
 console.log('Start seeding...');

 // Clear all existing data
 await prisma.$transaction([
  prisma.response.deleteMany(),
  prisma.response.deleteMany(),
  prisma.option.deleteMany(),
  prisma.question.deleteMany(),
  prisma.section.deleteMany(),
  prisma.survey.deleteMany(),
  prisma.user.deleteMany(),
  prisma.company.deleteMany(),
  prisma.rolePermission.deleteMany(),
  prisma.permission.deleteMany(),
  prisma.role.deleteMany(),
 ]);

 const permissions = [
  { name: 'CREATE_SURVEY', category: 'Survey', description: 'Create surveys' },
  { name: 'MANAGE_USERS', category: 'User', description: 'Manage users' },
  { name: 'VIEW_RESPONSES', category: 'Survey', description: 'View responses' },
 ];

 for (const perm of permissions) {
  await prisma.permission.create({ data: perm });
 }

 // Seed Roles and Role Permissions
 const adminRole = await prisma.role.create({
  data: {
   uuid: faker.string.uuid(),
   name: 'Admin',
   description: 'Administrator with full permissions',
   createdBy: 'system',
  },
 });

 const companyManagerRole = await prisma.role.create({
  data: {
   uuid: faker.string.uuid(),
   name: 'Company Manager',
   description: 'Manages a company and its operations',
   createdBy: 'system',
  },
 });

 const responderRole = await prisma.role.create({
  data: {
   uuid: faker.string.uuid(),
   name: 'Responder',
   description: 'Respondents for surveys',
   createdBy: 'system',
  },
 });

 const allPermissions = await prisma.permission.findMany();
 await prisma.rolePermission.createMany({
  data: allPermissions.map(permission => ({
   roleId: adminRole.id,
   permissionId: permission.id,
  })),
 });

 // Hash passwords
 const { BCRYPT_PASSWORD, SALT_ROUNDS } = process.env;
 const hash = bcrypt.hashSync(`password${BCRYPT_PASSWORD}`, parseInt(SALT_ROUNDS as string, 10));

 const company = await prisma.company.create({
  data: {
   uuid: faker.string.uuid(),
   name: 'Acme Corporation',
   email: 'contact@acme.com',
   phone: faker.phone.number().slice(0, 10),
   address: '123 Main Street',
   city: 'Metropolis',
   country: 'Exampleland',
   website: 'https://acme.com',
   activity: 'Software Development',
   numberOfEmployees: 100,
   status: true,
   createdBy: 'system',
  },
 });

 await prisma.user.create({
  data: {
   uuid: faker.string.uuid(),
   firstName: 'Admin',
   lastName: 'User',
   email: 'admin@admin.com',
   phone: faker.phone.number().slice(0, 10),
   status: true,
   password: hash,
   userType: 'SYSTEM_USER',
   createdBy: 'system',
   roleUuid: adminRole.uuid,
  },
 });

 const companyManager = await prisma.user.create({
  data: {
   uuid: faker.string.uuid(),
   firstName: 'Company',
   lastName: 'Manager',
   email: 'manager@manager.com',
   phone: faker.phone.number().slice(0, 10),
   lang: 'en',
   status: true,
   isCompanyMainContact: true,
   password: hash,
   userType: 'COMPANY_MANAGER',
   createdBy: 'system',
   roleUuid: companyManagerRole.uuid,
   companyUuid: company.uuid,
  },
 });

 await prisma.user.create({
  data: {
   uuid: faker.string.uuid(),
   firstName: 'Responder',
   lastName: 'User',
   email: 'responder@responder.com',
   phone: faker.phone.number().slice(0, 10),
   status: true,
   password: hash,
   userType: 'COMPANY_RESPONDER',
   createdBy: 'system',
   roleUuid: responderRole.uuid,
   companyUuid: company.uuid,
  },
 });

 // Seed Surveys, Sections, Questions, and Options
 const survey1 = await prisma.survey.create({
  data: {
   uuid: faker.string.uuid(),
   title: 'Customer Satisfaction Survey',
   description: 'A survey to understand customer satisfaction.',
   status: 'PUBLISHED',
   companyUuid: company.uuid,
   createdBy: companyManager.uuid,
  },
 });

 // Define sections for survey1
 const sections1 = [
  {
   uuid: faker.string.uuid(),
   title: 'Personal Information',
   surveyUuid: survey1.uuid,
  },
  {
   uuid: faker.string.uuid(),
   title: 'Feedback',
   surveyUuid: survey1.uuid,
  },
 ];

 const createdSections1 = await Promise.all(
  sections1.map(section =>
   prisma.section.create({
    data: section,
   }),
  ),
 );

 // Define questions for survey1
 const questions1 = [
  {
   uuid: faker.string.uuid(),
   title: 'What is your name?',
   type: QuestionType.shortAnswer,
   isRequired: true,
   sectionUuid: createdSections1[0].uuid,
  },
  {
   uuid: faker.string.uuid(),
   title: 'How satisfied are you with our service?',
   type: QuestionType.rating,
   isRequired: true,
   sectionUuid: createdSections1[1].uuid,
   maxRating: 5,
  },
  {
   uuid: faker.string.uuid(),
   title: 'What features do you like?',
   type: QuestionType.multipleChoice,
   isRequired: false,
   sectionUuid: createdSections1[1].uuid,
  },
 ];

 for (const question of questions1) {
  const createdQuestion = await prisma.question.create({
   data: question,
  });

  if (question.type === QuestionType.multipleChoice) {
   const options = ['Ease of use', 'Features', 'Pricing'].map((option, index) => ({
    uuid: faker.string.uuid(),
    value: option,
    questionUuid: createdQuestion.uuid,
    position: index + 1,
   }));
   await prisma.option.createMany({ data: options });
  }
 }

 // Second Survey
 const survey2 = await prisma.survey.create({
  data: {
   uuid: faker.string.uuid(),
   title: 'Sondage sur le développement',
   description: 'Un sondage pour recueillir des informations sur le domaine du développement.',
   status: 'PUBLISHED',
   companyUuid: company.uuid,
   createdBy: companyManager.uuid,
  },
 });

 const sections2Data = [
  {
   uuid: faker.string.uuid(),
   title: 'Informations générales',
   surveyUuid: survey2.uuid,
  },
  {
   uuid: faker.string.uuid(),
   title: 'Compétences techniques',
   surveyUuid: survey2.uuid,
  },
 ];

 const createdSections2 = await Promise.all(
  sections2Data.map(section =>
   prisma.section.create({
    data: section,
   }),
  ),
 );

 const questions2 = [
  {
   uuid: faker.string.uuid(),
   title: 'Quelle est votre spécialité principale en développement ?',
   type: QuestionType.shortAnswer,
   isRequired: true,
   sectionUuid: createdSections2[0].uuid,
  },
  {
   uuid: faker.string.uuid(),
   title: 'Quels langages de programmation utilisez-vous fréquemment ?',
   type: QuestionType.multipleChoice,
   isRequired: true,
   sectionUuid: createdSections2[1].uuid,
  },
  {
   uuid: faker.string.uuid(),
   title: 'Quelle est votre niveau de satisfaction avec les outils de développement actuels ?',
   type: QuestionType.rating,
   isRequired: false,
   sectionUuid: createdSections2[1].uuid,
   maxRating: 5,
  },
 ];

 for (const question of questions2) {
  const createdQuestion = await prisma.question.create({
   data: question,
  });

  if (question.type === QuestionType.multipleChoice) {
   const options = ['JavaScript', 'Python', 'Java', 'C#', 'Ruby'].map((option, index) => ({
    uuid: faker.string.uuid(),
    value: option,
    questionUuid: createdQuestion.uuid,
    position: index + 1,
   }));
   await prisma.option.createMany({ data: options });
  }
 }

 const survey3 = await prisma.survey.create({
  data: {
   uuid: faker.string.uuid(),
   title: 'Fondamentaux des compétences numériques',
   description: 'Un sondage pour évaluer les compétences numériques de base.',
   status: 'PUBLISHED',
   companyUuid: company.uuid,
   createdBy: companyManager.uuid,
  },
 });

 // Créer les sections une par une pour capturer leurs UUIDs
 const sectionData3 = [
  {
   uuid: faker.string.uuid(),
   title: 'Compétences générales',
   surveyUuid: survey3.uuid,
  },
  {
   uuid: faker.string.uuid(),
   title: 'Compétences pratiques',
   surveyUuid: survey3.uuid,
  },
 ];

 const createdSections3 = await Promise.all(
  sectionData3.map(section =>
   prisma.section.create({
    data: section,
   }),
  ),
 );

 // Créer les questions pour chaque section
 const questions3 = [
  {
   uuid: faker.string.uuid(),
   title: "Quelle est votre familiarité avec l'utilisation de l'e-mail ?",
   type: QuestionType.rating,
   isRequired: true,
   sectionUuid: createdSections3[0].uuid,
   maxRating: 5,
  },
  {
   uuid: faker.string.uuid(),
   title: 'Pouvez-vous effectuer des tâches de traitement de texte de base ?',
   type: QuestionType.trueFalse,
   isRequired: true,
   sectionUuid: createdSections3[1].uuid,
  },
  {
   uuid: faker.string.uuid(),
   title: 'Quels outils avez-vous utilisés pour la collaboration en ligne ?',
   type: QuestionType.multipleChoice,
   isRequired: false,
   sectionUuid: createdSections3[1].uuid,
  },
 ];

 for (const question of questions3) {
  const createdQuestion = await prisma.question.create({
   data: question,
  });

  // Ajouter des options pour les questions de type MultipleChoice
  if (question.type === QuestionType.multipleChoice) {
   const options = ['Google Docs', 'Slack', 'Microsoft Teams', 'Zoom'].map((option, index) => ({
    uuid: faker.string.uuid(),
    value: option,
    questionUuid: createdQuestion.uuid,
    position: index + 1,
   }));
   await prisma.option.createMany({ data: options });
  }
 }
 console.log('Seeding completed.');
}

if (process.env.NODE_ENV === 'development') {
 main()
  .catch(e => {
   console.error(e);
   process.exit(1);
  })
  .finally(async () => {
   await prisma.$disconnect();
  });
}
