import express from 'express';
const routes = express.Router();
import { UserController } from '@controllers/UserController';
import { createRequest, updateRequest, validateDeleteIds, validateParamId } from '@validators/UserValidators';
import { verifyAccessToken } from '@middlewares/AuthMiddleware';

const controller = new UserController();

routes.get('/users', verifyAccessToken, controller.index);
routes.post('/users', verifyAccessToken, createRequest, controller.create);
routes.get('/users/requirements', verifyAccessToken, controller.requirements);
routes.get('/users/:id', verifyAccessToken, validateParamId, controller.find);
routes.put('/users/:id', verifyAccessToken, updateRequest, controller.update);
routes.post('/users/delete', verifyAccessToken, validateDeleteIds, controller.delete);

export default routes;
