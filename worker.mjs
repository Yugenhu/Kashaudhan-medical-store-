const json=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff",...headers}});
const enc=new TextEncoder(),hex=b=>Array.from(b,x=>x.toString(16).padStart(2,"0")).join("");
const digest=async s=>hex(new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(s))));
const cookie=(v,age)=>"__Host-kasa-owner="+v+"; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age="+age;
const token=req=>req.headers.get("Cookie")?.match(/(?:^|;\s*)__Host-kasa-owner=([a-f0-9]{64})(?:;|$)/)?.[1]||"";
function equal(a,b){if(a.length!==b.length)return false;let x=0;for(let i=0;i<a.length;i++)x|=a.charCodeAt(i)^b.charCodeAt(i);return x===0}
async function body(req){if(!req.headers.get("content-type")?.toLowerCase().startsWith("application/json"))throw Error();const reader=req.body?.getReader();if(!reader)throw Error();let n=0,parts=[];while(true){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>8192){await reader.cancel();throw Error()}parts.push(value)}const bytes=new Uint8Array(n);let o=0;for(const p of parts){bytes.set(p,o);o+=p.byteLength}return JSON.parse(new TextDecoder().decode(bytes))}
function clean(v,max){if(typeof v!=="string"||!v.trim()||v.trim().length>max||/[\x00-\x1f\x7f]/.test(v.trim()))throw Error();return v.trim()}
export class PharmacistStore{
constructor(ctx,env){this.env=env;this.sql=ctx.storage.sql;this.sql.exec("CREATE TABLE IF NOT EXISTS profile (id INTEGER PRIMARY KEY, data TEXT NOT NULL)");this.sql.exec("CREATE TABLE IF NOT EXISTS attempts (key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL)");this.sql.exec("CREATE TABLE IF NOT EXISTS sessions (key TEXT PRIMARY KEY, expires INTEGER NOT NULL)")}
profile(){const r=this.sql.exec("SELECT data FROM profile WHERE id=1").toArray()[0];return r?JSON.parse(r.data):null}
limited(key,max,now){const r=this.sql.exec("SELECT count,expires FROM attempts WHERE key=?",key).toArray()[0];if(r&&r.expires>now&&r.count>=max)return true;if(!r||r.expires<=now)this.sql.exec("INSERT OR REPLACE INTO attempts VALUES (?,1,?)",key,now+900000);else this.sql.exec("UPDATE attempts SET count=count+1 WHERE key=?",key);return false}
async fetch(req){const path=new URL(req.url).pathname,m=req.method,now=Date.now(),pin=this.env.OWNER_PIN,secret=this.env.SESSION_SECRET;
if(path==="/api/pharmacist"&&m==="GET")return json({profile:this.profile()});
if(path==="/api/owner/health"&&m==="GET")return json({ready:/^[0-9]{6}$/.test(pin||"")&&typeof secret==="string"&&secret.length>=32,pinConfigured:typeof pin==="string",pinFormatValid:/^[0-9]{6}$/.test(pin||""),sessionSecretConfigured:typeof secret==="string",sessionSecretValid:typeof secret==="string"&&secret.length>=32});
if(!/^[0-9]{6}$/.test(pin||"")||typeof secret!=="string"||secret.length<32)return json({error:"Owner access is not configured."},503);
if(m==="POST"&&req.headers.get("origin")!==new URL(req.url).origin)return json({error:"Invalid origin."},403);
if(path==="/api/owner/login"&&m==="POST"){let b;try{b=await body(req)}catch{return json({error:"Invalid request."},400)}const p=b?.passcode;if(typeof p!=="string"||!/^[0-9]{6}$/.test(p))return json({error:"Enter six digits."},400);
const ip="ip:"+await digest(secret+":"+(req.headers.get("CF-Connecting-IP")||"unknown"));
this.sql.exec("DELETE FROM attempts WHERE expires<=?",now);this.sql.exec("DELETE FROM sessions WHERE expires<=?",now);
const blocked=(key,max)=>{const r=this.sql.exec("SELECT count,expires FROM attempts WHERE key=?",key).toArray()[0];return !!(r&&r.expires>now&&r.count>=max)};
if(blocked("global",35)||blocked(ip,5))return json({error:"Too many attempts. Try again in 15 minutes."},429,{"retry-after":"900"});
if(!equal(p,pin)){this.limited("global",35,now);this.limited(ip,5,now);return json({error:"Incorrect passcode."},401)}
const t=hex(crypto.getRandomValues(new Uint8Array(32))),k=await digest(secret+":"+pin+":"+t);this.sql.exec("DELETE FROM sessions");this.sql.exec("INSERT INTO sessions VALUES (?,?)",k,now+7200000);return json({profile:this.profile()},200,{"set-cookie":cookie(t,7200)})}
const t=token(req);if(!t)return json({error:"Sign in first."},401);const k=await digest(secret+":"+pin+":"+t);const valid=()=>{const r=this.sql.exec("SELECT expires FROM sessions WHERE key=?",k).toArray()[0];return r&&r.expires>Date.now()};if(!valid())return json({error:"Session expired."},401);
if(path==="/api/owner/session"&&m==="GET")return json({profile:this.profile()});
if(path==="/api/owner/logout"&&m==="POST"){this.sql.exec("DELETE FROM sessions WHERE key=?",k);return json({ok:true},200,{"set-cookie":cookie("",0)})}
if(path==="/api/owner/publish"&&m==="POST"){let p;try{const b=await body(req);if(b.confirmed!==true)throw Error();p={name:clean(b.name,100),qualification:clean(b.qualification,100),registration:clean(b.registration,80),updated:new Date().toISOString()}}catch{return json({error:"Provide verified name, qualification and registration number."},400)}if(!valid())return json({error:"Sign in again."},401);this.sql.exec("INSERT OR REPLACE INTO profile VALUES (1,?)",JSON.stringify(p));return json({profile:p})}
return json({error:"Not found."},404)}}
export default{async fetch(req,env){const path=new URL(req.url).pathname;
if(path==="/api/owner/health"){const pin=env.OWNER_PIN,secret=env.SESSION_SECRET;const pinConfigured=typeof pin==="string",pinFormatValid=/^[0-9]{6}$/.test(pin||""),sessionSecretConfigured=typeof secret==="string",sessionSecretValid=sessionSecretConfigured&&secret.length>=32;return json({configuredWorker:"kasaudhan-medical-store",hostname:new URL(req.url).hostname,ready:pinFormatValid&&sessionSecretValid,pinConfigured,pinFormatValid,sessionSecretConfigured,sessionSecretValid})}
if(path.startsWith("/api/")){try{return await env.PHARMACIST.get(env.PHARMACIST.idFromName("kasaudhan-owner-v1")).fetch(req)}catch{return json({error:"Service temporarily unavailable."},503)}}return env.ASSETS.fetch(req)}};
