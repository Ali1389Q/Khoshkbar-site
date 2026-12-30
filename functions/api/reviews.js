import {allowed} from '../_limit.js';
const isAdmin=(r,env)=>env.ADMIN_PASSWORD&&r.headers.get('x-admin')===env.ADMIN_PASSWORD;
const fail=(error,status)=>Response.json({error},{status});
export async function onRequestGet({request,env}){
 const all=new URL(request.url).searchParams.has('all');
 if(all&&!isAdmin(request,env))return fail('رمز نادرست است.',401);
 const {results}=await env.DB.prepare(`SELECT * FROM reviews ${all?'':'WHERE approved=1'} ORDER BY id DESC LIMIT 100`).all();
 return Response.json(results);
}
export async function onRequestPost({request,env}){
 const b=await request.json();
 if(b.action){
  if(!isAdmin(request,env))return fail('رمز نادرست است.',401);
  const sql=b.action==='delete'?'DELETE FROM reviews WHERE id=?':'UPDATE reviews SET approved=1 WHERE id=?';
  await env.DB.prepare(sql).bind(b.id).run();return Response.json({ok:true});
 }
 const name=String(b.name||'').trim().slice(0,40),text=String(b.text||'').trim().slice(0,500),rating=Math.min(5,Math.max(1,parseInt(b.rating)||5));
 if(!name||!text||b.website)return fail('نام و نظر را کامل بنویسید.',400);
 if(!await allowed(env,request,'review',3))return fail('کمی بعد دوباره امتحان کنید.',429);
 await env.DB.prepare('INSERT INTO reviews(name,text,rating) VALUES(?,?,?)').bind(name,text,rating).run();
 return Response.json({ok:true});
}
