import express from 'express';
const routes = express.Router();
import { CompanyResponderController } from '@controllers/CompanyResponderController';
import {
 createRequest,
 updateRequest,
 validateDeleteIds,
 validateParamId,
} from '@validators/CompanyResponderValidators';
import { verifyAccessToken } from '@middlewares/AuthMiddleware';

const controller = new CompanyResponderController();

routes.get('/company-responders', verifyAccessToken, controller.index);
routes.post('/company-responders', verifyAccessToken, createRequest, controller.create);
routes.get('/company-responders/requirements', verifyAccessToken, controller.requirements);
routes.get('/company-responders/:id', verifyAccessToken, validateParamId, controller.find);
routes.put('/company-responders/:id', verifyAccessToken, updateRequest, controller.update);
routes.post('/company-responders/delete', verifyAccessToken, validateDeleteIds, controller.delete);

export default routes;
