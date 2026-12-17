import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
const prisma=new PrismaClient();
async function main(){
  const email=process.env.ADMIN_EMAIL, password=process.env.ADMIN_PASSWORD;
  if(email&&password){
    if(password.length<10) throw new Error('ADMIN_PASSWORD min 10 chars');
    const passwordHash=await bcrypt.hash(password,12);
    await prisma.user.upsert({where:{email:email.toLowerCase()},update:{role:'ADMIN',passwordHash},create:{email:email.toLowerCase(),passwordHash,role:'ADMIN'}});
    console.log('[seed] admin provisioned');
  }
  if(process.env.SEED_DEMO_DATA==='true'){
    const demoEmail='demo@flowboard.local';
    const passwordHash=await bcrypt.hash('DemoFlow123!',12);
    const user=await prisma.user.upsert({where:{email:demoEmail},update:{},create:{email:demoEmail,passwordHash}});
    const existing=await prisma.project.findFirst({where:{name:'Demo: Website Launch',members:{some:{userId:user.id}}}});
    if(!existing){
      const p=await prisma.project.create({data:{name:'Demo: Website Launch',description:'Labelled demo data (SEED_DEMO_DATA=true)',color:'#7c3aed',members:{create:{userId:user.id,role:'OWNER'}}}});
      await prisma.task.createMany({data:[
        {projectId:p.id,title:'Design homepage',status:'DONE',priority:'HIGH',labels:['design'],assigneeId:user.id},
        {projectId:p.id,title:'Build checkout',status:'IN_PROGRESS',priority:'URGENT',labels:['dev'],assigneeId:user.id},
        {projectId:p.id,title:'Write launch post',status:'TODO',priority:'MEDIUM',labels:['marketing']},
      ]});
    }
    console.log('[seed] demo data ready: demo@flowboard.local / DemoFlow123!');
  }
}
main().finally(()=>prisma.$disconnect());
