
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { getEnv } from '../config/env.js';
import { prisma } from '../utils/prisma.js';
import { AppError, forbidden, notFound } from '../utils/errors.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { canAccessProject, canManageProject, progressPercent } from '../services/rules.js';

const router=Router();
const email=z.string().trim().toLowerCase().email().max(254);
const authBody=z.object({email,password:z.string().min(8).max(128)});
const projectBody=z.object({name:z.string().trim().min(1).max(120),description:z.string().max(2000).default(''),color:z.string().max(20).default('#7c3aed'),dueDate:z.string().datetime().nullable().optional()});
const taskBody=z.object({title:z.string().trim().min(1).max(200),description:z.string().max(4000).default(''),status:z.enum(['TODO','IN_PROGRESS','REVIEW','DONE']).default('TODO'),priority:z.enum(['LOW','MEDIUM','HIGH','URGENT']).default('MEDIUM'),labels:z.array(z.string().trim().min(1).max(30)).max(10).default([]),dueDate:z.string().datetime().nullable().optional(),assigneeId:z.string().uuid().nullable().optional()});
const demoBody=z.object({name:z.string().trim().min(1).max(120),email,company:z.string().max(160).default(''),message:z.string().max(2000).default('')});

function token(user:{id:string;role:string}){return jwt.sign({sub:user.id,role:user.role},getEnv().JWT_SECRET,{expiresIn:getEnv().JWT_EXPIRES_IN as never});}
const publicUser=(u:{id:string;email:string;role:string;createdAt:Date})=>({id:u.id,email:u.email,role:u.role,createdAt:u.createdAt});

async function membership(projectId:string,userId:string){
  const m=await prisma.projectMember.findUnique({where:{projectId_userId:{projectId,userId}}});
  if(!m||!canAccessProject(m.role)) throw forbidden();
  return m;
}
async function ownerMembership(projectId:string,userId:string){
  const m=await membership(projectId,userId);
  if(!canManageProject(m.role)) throw new AppError(403,'FORBIDDEN','Only the project owner can do this');
  return m;
}
async function projectDto(projectId:string){
  const p=await prisma.project.findUnique({where:{id:projectId},include:{members:{include:{user:{select:{id:true,email:true}}}},tasks:{include:{assignee:{select:{id:true,email:true}},comments:{include:{user:{select:{id:true,email:true}}},orderBy:{createdAt:'asc'}}},orderBy:{createdAt:'asc'}}}});
  if(!p) throw notFound('Project');
  return {...p,progress:progressPercent(p.tasks),taskCount:p.tasks.length,doneCount:p.tasks.filter(t=>t.status==='DONE').length};
}

router.get('/health',(_req,res)=>res.json({status:'ok'}));
router.get('/ready',async(_req,res,next)=>{try{await prisma.$queryRaw`SELECT 1`;res.json({status:'ready'});}catch(e){next(e);}});

router.post('/auth/register',async(req,res,next)=>{try{
  const body=authBody.parse(req.body);
  if(await prisma.user.findUnique({where:{email:body.email}})) throw new AppError(409,'EMAIL_TAKEN','Email already registered');
  const user=await prisma.user.create({data:{email:body.email,passwordHash:await bcrypt.hash(body.password,12)}});
  res.status(201).json({user:publicUser(user),accessToken:token(user)});
}catch(e){next(e);}});

router.post('/auth/login',async(req,res,next)=>{try{
  const body=authBody.parse(req.body);
  const user=await prisma.user.findUnique({where:{email:body.email}});
  const hash=user?.passwordHash??'$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinv';
  if(!user||!(await bcrypt.compare(body.password,hash))) throw new AppError(401,'INVALID_CREDENTIALS','Invalid email or password');
  res.json({user:publicUser(user),accessToken:token(user)});
}catch(e){next(e);}});

router.post('/demo-requests',async(req,res,next)=>{try{
  const body=demoBody.parse(req.body);
  const demo=await prisma.demoRequest.create({data:body});
  res.status(201).json({demoRequest:{id:demo.id,createdAt:demo.createdAt}});
}catch(e){next(e);}});
router.get('/demo-requests',requireAuth,requireAdmin,async(_req,res,next)=>{try{
  res.json({data:await prisma.demoRequest.findMany({orderBy:{createdAt:'desc'}})});
}catch(e){next(e);}});

router.use(requireAuth);

router.get('/projects',async(req,res,next)=>{try{
  const projects=await prisma.project.findMany({where:{members:{some:{userId:req.user!.id}}},include:{tasks:{select:{status:true}},members:{select:{userId:true,role:true}}},orderBy:{createdAt:'desc'}});
  res.json({data:projects.map(p=>({...p,progress:progressPercent(p.tasks),taskCount:p.tasks.length,myRole:p.members.find(m=>m.userId===req.user!.id)?.role}))});
}catch(e){next(e);}});

router.post('/projects',async(req,res,next)=>{try{
  const body=projectBody.parse(req.body);
  const p=await prisma.project.create({data:{name:body.name,description:body.description,color:body.color,dueDate:body.dueDate?new Date(body.dueDate):null,members:{create:{userId:req.user!.id,role:'OWNER'}}}});
  res.status(201).json({project:await projectDto(p.id)});
}catch(e){next(e);}});

router.get('/projects/:id',async(req,res,next)=>{try{
  await membership(req.params.id,req.user!.id);
  res.json({project:await projectDto(req.params.id)});
}catch(e){next(e);}});

router.put('/projects/:id',async(req,res,next)=>{try{
  await ownerMembership(req.params.id,req.user!.id);
  const body=projectBody.parse(req.body);
  await prisma.project.update({where:{id:req.params.id},data:{name:body.name,description:body.description,color:body.color,dueDate:body.dueDate?new Date(body.dueDate):null}});
  res.json({project:await projectDto(req.params.id)});
}catch(e){next(e);}});

router.delete('/projects/:id',async(req,res,next)=>{try{
  await ownerMembership(req.params.id,req.user!.id);
  await prisma.project.delete({where:{id:req.params.id}});
  res.json({deleted:true});
}catch(e){next(e);}});

router.post('/projects/:id/members',async(req,res,next)=>{try{
  await ownerMembership(req.params.id,req.user!.id);
  const body=z.object({email}).parse(req.body);
  const invitee=await prisma.user.findUnique({where:{email:body.email}});
  if(!invitee) throw new AppError(404,'USER_NOT_FOUND','No Flowboard account with that email yet');
  await prisma.projectMember.upsert({where:{projectId_userId:{projectId:req.params.id,userId:invitee.id}},update:{},create:{projectId:req.params.id,userId:invitee.id,role:'MEMBER'}});
  res.status(201).json({project:await projectDto(req.params.id)});
}catch(e){next(e);}});

router.post('/projects/:id/tasks',async(req,res,next)=>{try{
  await membership(req.params.id,req.user!.id);
  const body=taskBody.parse(req.body);
  if(body.assigneeId) await membership(req.params.id,body.assigneeId);
  const task=await prisma.task.create({data:{projectId:req.params.id,title:body.title,description:body.description,status:body.status,priority:body.priority,labels:body.labels,dueDate:body.dueDate?new Date(body.dueDate):null,assigneeId:body.assigneeId??null}});
  res.status(201).json({task});
}catch(e){next(e);}});

async function taskWithAccess(taskId:string,userId:string){
  const task=await prisma.task.findUnique({where:{id:taskId}});
  if(!task) throw notFound('Task');
  await membership(task.projectId,userId);
  return task;
}
router.put('/tasks/:id',async(req,res,next)=>{try{
  const existing=await taskWithAccess(req.params.id,req.user!.id);
  const body=taskBody.partial().parse(req.body);
  if(body.assigneeId) await membership(existing.projectId,body.assigneeId);
  const task=await prisma.task.update({where:{id:req.params.id},data:{...body,dueDate:body.dueDate===undefined?undefined:body.dueDate?new Date(body.dueDate):null}});
  res.json({task});
}catch(e){next(e);}});
router.post('/tasks/:id/move',async(req,res,next)=>{try{
  await taskWithAccess(req.params.id,req.user!.id);
  const body=z.object({status:z.enum(['TODO','IN_PROGRESS','REVIEW','DONE'])}).parse(req.body);
  const task=await prisma.task.update({where:{id:req.params.id},data:{status:body.status}});
  const project=await projectDto(task.projectId);
  res.json({task,progress:project.progress});
}catch(e){next(e);}});
router.delete('/tasks/:id',async(req,res,next)=>{try{
  await taskWithAccess(req.params.id,req.user!.id);
  await prisma.task.delete({where:{id:req.params.id}});
  res.json({deleted:true});
}catch(e){next(e);}});
router.post('/tasks/:id/comments',async(req,res,next)=>{try{
  await taskWithAccess(req.params.id,req.user!.id);
  const body=z.object({body:z.string().trim().min(1).max(2000)}).parse(req.body);
  const comment=await prisma.comment.create({data:{taskId:req.params.id,userId:req.user!.id,body:body.body},include:{user:{select:{id:true,email:true}}}});
  res.status(201).json({comment});
}catch(e){next(e);}});

router.get('/my-tasks',async(req,res,next)=>{try{
  const q=typeof req.query.q==='string'?req.query.q:'';
  const status=typeof req.query.status==='string'?req.query.status:undefined;
  const tasks=await prisma.task.findMany({where:{assigneeId:req.user!.id,...(status?{status:status as never}:{}),...(q?{title:{contains:q,mode:'insensitive'}}:{})},include:{project:{select:{id:true,name:true,color:true}}},orderBy:{dueDate:'asc'}});
  res.json({data:tasks});
}catch(e){next(e);}});

export { router as apiRoutes };
