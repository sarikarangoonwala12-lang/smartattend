// Synthetic regression fixture. Never imported by the app or used as user-facing attendance.
import { blankState,addDays,dow } from '../logic.js';
export const today='2026-12-12';
export function fixture(){const s=blankState();s.target=81;s.subjects=['QA Subject Alpha','QA Subject Beta','QA Subject Gamma'].map((name,i)=>({id:`qa${i}`,name,code:`Q${i}`,credits:3,sem:s.sem}));s.gpa.prev=[{name:'Example only',credits:5,sgpa:8.72}];
 for(let i=327;i>=0;i--){const date=addDays(today,-i);if(dow(date)>4||i%33===0||i<6&&i%2)continue;for(let k=0;k<3;k++){const status=(i+k)%23===0?'holiday':(i+k)%11===0?'cancelled':(i+k*2)%8===0||i>180&&(i+k)%11===0?'absent':'present';const key=`${date}|qa${k}`;s.records[key]={date,subjectId:`qa${k}`,slotId:`qa${k}`,status};}}
 return s;}
