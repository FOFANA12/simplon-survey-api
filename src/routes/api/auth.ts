import express from 'express';
const routes = express.Router();
import { loginRequest, forgetPwdRequest, resetPwdRequest, updateProfilRequest } from '@validators/AuthValidator';
import { verifyAccessToken } from '@middlewares/AuthMiddleware';
import { AuthUserController } from '@controllers/AuthController';

const controller = new AuthUserController();

routes.post('/login', loginRequest, controller.login);
routes.post('/forget-password', forgetPwdRequest, controller.forgotPassword);
routes.post('/reset-password', resetPwdRequest, controller.resetPassword);
routes.get('/refresh-token', controller.refreshToken);

routes.get('/my-profile/requirements', verifyAccessToken, controller.getProfileRequirements);
routes.get('/my-profile', verifyAccessToken, controller.getMyProfile);
routes.put('/my-profile', verifyAccessToken, updateProfilRequest, controller.updateProfile);

routes.get('/logout', controller.logout);

export default routes;
