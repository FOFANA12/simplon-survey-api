import express, { Request, Response } from 'express';
const routes = express.Router();

import authRoutes from './auth';

import companyRoutes from './company';
import surveyRoutes from './survey';
import companyManagerRoutes from './companyManager';
import companyResponderRoutes from './companyResponder';
import roleRoutes from './role';
import userRoutes from './user';

routes.get('/', (_req: Request, res: Response) => {
 res.send(`main api route!`);
});

routes.use(authRoutes);
routes.use(companyRoutes);
routes.use(surveyRoutes);
routes.use(companyManagerRoutes);
routes.use(companyResponderRoutes);
routes.use(roleRoutes);
routes.use(userRoutes);

export default routes;
