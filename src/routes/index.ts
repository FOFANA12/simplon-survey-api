import express from 'express';
const routes = express.Router();

import apiRoutes from './api';
import webRoutes from './web';
routes.use('/api', apiRoutes);
routes.use(webRoutes);

export default routes;
