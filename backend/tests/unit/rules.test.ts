import { describe,expect,it } from 'vitest';
import { canAccessProject,canManageProject,progressPercent,nextStatus,prevStatus,isValidTransition } from '../../src/services/rules.js';
import { loadEnv } from '../../src/config/env.js';
describe('permission rules',()=>{
 it('owner and member can access, outsider cannot',()=>{expect(canAccessProject('OWNER')).toBe(true);expect(canAccessProject('MEMBER')).toBe(true);expect(canAccessProject(null)).toBe(false);});
 it('only owner manages project/invites',()=>{expect(canManageProject('OWNER')).toBe(true);expect(canManageProject('MEMBER')).toBe(false);});
});
describe('progress',()=>{
 it('empty project is 0%',()=>expect(progressPercent([])).toBe(0));
 it('calculates done ratio',()=>expect(progressPercent([{status:'DONE'},{status:'TODO'},{status:'DONE'},{status:'REVIEW'}])).toBe(50));
 it('rounds',()=>expect(progressPercent([{status:'DONE'},{status:'TODO'},{status:'TODO'}])).toBe(33));
});
describe('status transitions',()=>{
 it('next/prev walk columns',()=>{expect(nextStatus('TODO')).toBe('IN_PROGRESS');expect(nextStatus('DONE')).toBeNull();expect(prevStatus('REVIEW')).toBe('IN_PROGRESS');expect(prevStatus('TODO')).toBeNull();});
 it('validates statuses',()=>{expect(isValidTransition('TODO','DONE')).toBe(true);});
});
describe('env validation',()=>{
 it('rejects missing JWT secret',()=>expect(()=>loadEnv({DATABASE_URL:'postgresql://x/y'})).toThrow());
 it('rejects non-postgres DATABASE_URL',()=>expect(()=>loadEnv({DATABASE_URL:'mysql://x/y',JWT_SECRET:'x'.repeat(40)})).toThrow());
});
