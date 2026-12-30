export async function allowed(env,request,kind,max){
 const key=kind+':'+request.headers.get('cf-connecting-ip')+':'+new Date().toISOString().slice(0,13);
 const r=await env.DB.prepare('INSERT INTO hits(k,n) VALUES(?,1) ON CONFLICT(k) DO UPDATE SET n=n+1 RETURNING n').bind(key).first();
 return r.n<=max;
}
