import fs from 'node:fs/promises';
import path from 'node:path';
import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
const derive=promisify(scrypt), SESSION_MS=12*60*60*1000;
const fail=(status,message)=>Object.assign(new Error(message),{status});
const tokenHash=t=>createHash('sha256').update(t).digest('hex');
const publicUser=u=>({id:u.id,name:u.name,email:u.email});
export async function createAuth(dir,{secureCookies=false}={}){
 await fs.mkdir(dir,{recursive:true,mode:0o700});
 const file=path.join(dir,'accounts.json');
 let users=[];try{users=JSON.parse(await fs.readFile(file,'utf8'));if(!Array.isArray(users))throw Error('Invalid account database');}catch(e){if(e.code!=='ENOENT')throw e;}
 const sessions=new Map(), attempts=new Map();let queue=Promise.resolve();
 const cookie=(t,age)=>`nyaya_session=${t}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${secureCookies?'; Secure':''}`;
 const readSession=req=>{const raw=(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith('nyaya_session='))?.slice('nyaya_session='.length);if(!raw||!/^[a-f0-9]{64}$/.test(raw))return null;const key=tokenHash(raw),s=sessions.get(key);if(!s||s.expires<=Date.now()){sessions.delete(key);return null;}const user=users.find(u=>u.id===s.userId);return user?{key,user:publicUser(user)}:null;};
 function start(req,u){const prior=readSession(req);if(prior)sessions.delete(prior.key);for(const [k,v] of sessions)if(v.expires<=Date.now())sessions.delete(k);const raw=randomBytes(32).toString('hex');sessions.set(tokenHash(raw),{userId:u.id,expires:Date.now()+SESSION_MS});return {user:publicUser(u),cookie:cookie(raw,SESSION_MS/1000),prior:prior?.key};}
 function throttle(req){const now=Date.now(),key=req.socket.remoteAddress||'local';for(const [k,v] of attempts)if(v.until<=now)attempts.delete(k);const a=attempts.get(key)||{count:0,until:now+5*60*1000};if(a.count>=12)throw fail(429,'Too many login or signup attempts. Try again in five minutes.');a.count++;attempts.set(key,a);}
 function credentials(d,signup){const email=typeof d?.email==='string'?d.email.trim().toLowerCase():'',password=d?.password,name=typeof d?.name==='string'?d.name.trim():'';if(email.length>254||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email)||email.split('@').length!==2)throw fail(400,'Enter a valid email address.');if(typeof password!=='string'||password.length>128||password.length<(signup?8:1))throw fail(400,signup?'Use a password of 8–128 characters.':'Enter your password.');if(signup&&(!name||name.length>40))throw fail(400,'Enter a name of 1–40 characters.');return {email,password,name};}
 async function signup(req,d){throttle(req);const {email,password,name}=credentials(d,true);const salt=randomBytes(16).toString('hex'),hash=(await derive(password,salt,64)).toString('hex');const op=queue.then(async()=>{if(users.some(u=>u.email===email))throw fail(409,'An account already exists. Please log in.');const u={id:randomBytes(16).toString('hex'),email,name,salt,hash};const next=[...users,u],tmp=file+'.'+randomBytes(8).toString('hex')+'.tmp';try{await fs.writeFile(tmp,JSON.stringify(next),{mode:0o600,flag:'wx'});await fs.rename(tmp,file);}finally{await fs.rm(tmp,{force:true});}users=next;return start(req,u);});queue=op.catch(()=>{});return op;}
 async function login(req,d){throttle(req);const {email,password}=credentials(d,false),u=users.find(u=>u.email===email);const salt=u?.salt||'00000000000000000000000000000000',hash=await derive(password,salt,64);const expected=u?Buffer.from(u.hash,'hex'):Buffer.alloc(64);if(!timingSafeEqual(hash,expected)||!u)throw fail(401,'Incorrect email or password.');return start(req,u);}
 function logout(req){const prior=readSession(req);if(prior)sessions.delete(prior.key);return {cookie:cookie('',0),prior:prior?.key};}
 return {signup,login,logout,readSession};
}
