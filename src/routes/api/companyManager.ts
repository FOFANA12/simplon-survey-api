import express from 'express';
const routes = express.Router();
import { CompanyManagerController } from '@controllers/CompanyManagerController';
import { createRequest, updateRequest, validateDeleteIds, validateParamId } from '@validators/CompanyManagerValidators';
import { verifyAccessToken } from '@middlewares/AuthMiddleware';

const controller = new CompanyManagerController();

routes.get('/company-managers', verifyAccessToken, controller.index);
routes.post('/company-managers', verifyAccessToken, createRequest, controller.create);
routes.get('/company-managers/requirements', verifyAccessToken, controller.requirements);
routes.get('/company-managers/:id', verifyAccessToken, validateParamId, controller.find);
routes.put('/company-managers/:id', verifyAccessToken, updateRequest, controller.update);
routes.post('/company-managers/delete', verifyAccessToken, validateDeleteIds, controller.delete);

export default routes;
