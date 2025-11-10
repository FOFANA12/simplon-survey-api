if (process.env.NODE_ENV === 'production') {
 require('module-alias/register');
}

import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.resolve(__dirname, '../.env') });

import express, { NextFunction, Request, Response } from 'express';
import bodyParser from 'body-parser';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';

import i18next from './config/i18n';
import middleware from 'i18next-http-middleware';
import ErrorHandler from './middlewares/ErrorMiddleware';
import fileUploadConfig from './config/file-upload';
const { PORT } = process.env;
import routes from './routes';
import fileUpload from 'express-fileupload';

const app: express.Application = express();

app.use(express.static(path.join(process.cwd(), 'public')));

// Set up view engine
app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'views'));

app.use(
 cors({
  origin: ['http://127.0.0.1:8080', 'http://localhost:8080', 'https://simplon-survey.vercel.app'],
  credentials: true,
  allowedHeaders: ['Authorization', 'Content-Type', 'X-Requested-With'],
 }),
);

// Set the CSP middleware
app.use(helmet());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(fileUpload(fileUploadConfig()));

app.use((req: Request, _res: Response, next: NextFunction) => {
 const locale = req.query.locale as string;

 if (locale && ['fr', 'en'].includes(locale)) {
  req.i18n.changeLanguage(locale);
 }
 next();
});

app.use(middleware.handle(i18next));
app.use(routes);

app.all('/*', () => {
 throw new Error('404 Not Found');
});

app.use(ErrorHandler);

// Start the server only if this script is run directly
if (require.main === module) {
 app.listen(PORT, () => {
  console.log(`server started at http://127.0.0.1:${PORT}`);
 });
}

export default app;
