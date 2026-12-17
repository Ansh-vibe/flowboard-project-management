import type { NextFunction,Request,Response } from 'express';
import jwt from 'jsonwebtoken';
import { getEnv } from '../config/env.js';
import { prisma } from '../utils/prisma.js';
import { AppError } from '../utils/errors.js';
// eslint-disable-next-line @typescript-eslint/no-namespace
declare global{namespace Express{interface Request{user?:{id:string;email:string;role:'USER'|'ADMIN'}}}}
export async function requireAuth(req:Request,_res:Response,next:NextFunction){
 try{
  const token=req.headers.authorization?.replace(/^Bearer\s+/i,'');
  if(!token) throw new AppError(401,'UNAUTHORIZED','Sign in required');
  const payload=jwt.verify(token,getEnv().JWT_SECRET) as {sub:string};
  const user=await prisma.user.findUnique({where:{id:payload.sub},select:{id:true,email:true,role:true}});
  if(!user) throw new AppError(401,'UNAUTHORIZED','Account no longer exists');
  req.user=user; next();
 }catch(e){next(e instanceof AppError?e:new AppError(401,'UNAUTHORIZED','Invalid or expired token'));}
}
export function requireAdmin(req:Request,_res:Response,next:NextFunction){
 if(req.user?.role!=='ADMIN') return next(new AppError(403,'FORBIDDEN','Admin only'));
 next();
}
