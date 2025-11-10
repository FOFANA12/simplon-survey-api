import express from 'express';
const routes = express.Router();
import { RoleController } from '@controllers/RoleController';
import { createRequest, updateRequest, validateDeleteIds, validateParamId } from '@validators/RoleValidators';

const controller = new RoleController();

routes.get('/roles', controller.index);
routes.get('/roles/requirements', controller.requirements);
routes.post('/roles', createRequest, controller.create);
routes.get('/roles/:id', validateParamId, controller.find);
routes.put('/roles/:id', updateRequest, controller.update);
routes.post('/roles/delete', validateDeleteIds, controller.delete);

export default routes;
