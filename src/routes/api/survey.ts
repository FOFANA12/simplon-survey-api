import express from 'express';
const routes = express.Router();
import { SurveyController } from '@controllers/SurveyController';
import {
 createRequest,
 updateRequest,
 validateDeleteIds,
 validateParamId,
} from '@validators/CompanyResponderValidators';
import { verifyAccessToken } from '@middlewares/AuthMiddleware';

const controller = new SurveyController();

routes.get('/surveys', verifyAccessToken, controller.index);
// routes.post('/surveys', verifyAccessToken, createRequest, controller.create);
// routes.get('/surveys/requirements', verifyAccessToken, controller.requirements);
// routes.get('/surveys/:id', verifyAccessToken, validateParamId, controller.find);
// routes.put('/surveys/:id', verifyAccessToken, updateRequest, controller.update);
routes.post('/surveys/delete', verifyAccessToken, validateDeleteIds, controller.delete);

export default routes;
