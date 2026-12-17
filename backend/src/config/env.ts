import { z } from 'zod';
const schema=z.object({
 NODE_ENV:z.enum(['development','test','production']).default('development'),
 PORT:z.coerce.number().int().min(1).max(65535).default(4003),
 DATABASE_URL:z.string({error:'DATABASE_URL is required'}).refine(u=>/^postgres(ql)?:\/\//.test(u),'DATABASE_URL must be PostgreSQL'),
 JWT_SECRET:z.string({error:'JWT_SECRET is required'}).min(32),
 JWT_EXPIRES_IN:z.string().default('7d'),
 CORS_ORIGINS:z.string().optional().default('').transform(v=>v.split(',').map(s=>s.trim()).filter(Boolean)).refine(o=>!o.includes('*'),'no wildcard CORS'),
});
export type Env=z.infer<typeof schema>;
export const loadEnv=(s:NodeJS.ProcessEnv=process.env):Env=>schema.parse(s);
let cached:Env|undefined; export const getEnv=()=>cached??=loadEnv();
