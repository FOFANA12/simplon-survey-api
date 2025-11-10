import express from 'express';
const routes = express.Router();
import { CompanyController } from '@controllers/CompanyController';
import { createRequest, updateRequest, validateDeleteIds, validateParamId } from '@validators/CompanyValidators';

const controller = new CompanyController();

routes.get('/companies', controller.index);
routes.post('/companies', createRequest, controller.create);
routes.get('/companies/:id', validateParamId, controller.find);
routes.put('/companies/:id', updateRequest, controller.update);
routes.post('/companies/delete', validateDeleteIds, controller.delete);

export default routes;
