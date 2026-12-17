import type { NextFunction,Request,Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/errors.js';
export function errorHandler(err:unknown,_req:Request,res:Response,_next:NextFunction){
 if(err instanceof ZodError) return res.status(400).json({error:{code:'VALIDATION_ERROR',message:err.issues.map(i=>i.message).join('; ')}});
 if(err instanceof AppError) return res.status(err.status).json({error:{code:err.code,message:err.message}});
 console.error('[flowboard]',err);
 return res.status(500).json({error:{code:'INTERNAL_ERROR',message:'An unexpected error occurred'}});
}
export const notFoundHandler=(_req:Request,res:Response)=>res.status(404).json({error:{code:'NOT_FOUND',message:'Route not found'}});
