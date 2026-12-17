import 'dotenv/config';
import { createApp } from '../src/app.js';
process.env.DATABASE_URL ??= process.env.POSTGRES_PRISMA_URL ?? process.env.POSTGRES_URL;
export default createApp();
