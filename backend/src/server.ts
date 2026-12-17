import 'dotenv/config';
import { createApp } from './app.js';
import { getEnv } from './config/env.js';
const port=getEnv().PORT;
createApp().listen(port,()=>console.log(`[flowboard-api] listening on ${port}`));
