export type MemberRole='OWNER'|'MEMBER';
export type TaskStatus='TODO'|'IN_PROGRESS'|'REVIEW'|'DONE';
export const STATUSES:TaskStatus[]=['TODO','IN_PROGRESS','REVIEW','DONE'];
export function canAccessProject(role:MemberRole|null|undefined){return role==='OWNER'||role==='MEMBER';}
export function canManageProject(role:MemberRole|null|undefined){return role==='OWNER';}
export function canInvite(role:MemberRole|null|undefined){return role==='OWNER';}
export function progressPercent(tasks:{status:TaskStatus}[]){if(!tasks.length)return 0;return Math.round(tasks.filter(t=>t.status==='DONE').length/tasks.length*100);}
export function isValidTransition(from:TaskStatus,to:TaskStatus){return STATUSES.includes(from)&&STATUSES.includes(to);}
export function nextStatus(s:TaskStatus):TaskStatus|null{const i=STATUSES.indexOf(s);return i<STATUSES.length-1?STATUSES[i+1]??null:null;}
export function prevStatus(s:TaskStatus):TaskStatus|null{const i=STATUSES.indexOf(s);return i>0?STATUSES[i-1]??null:null;}
