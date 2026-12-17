import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { getEnv } from './config/env.js';
import { apiRoutes } from './routes/api.routes.js';
import { errorHandler, notFoundHandler } from './middleware/error-handler.js';
export function createApp(){
 const env=getEnv(); const app=express();
 app.set('trust proxy',env.NODE_ENV==='production'?1:false);
 app.use((helmet as unknown as ()=>express.RequestHandler)());
 app.use(cors({origin:env.CORS_ORIGINS,methods:['GET','POST','PUT','DELETE'],allowedHeaders:['Content-Type','Authorization']}));
 app.use(express.json({limit:'64kb'}));
 app.use('/api/auth',rateLimit({windowMs:15*60*1000,limit:30,standardHeaders:'draft-8',legacyHeaders:false}));
 app.use('/api',apiRoutes);
 app.use(notFoundHandler); app.use(errorHandler);
 return app;
}
