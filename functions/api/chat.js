import {allowed} from '../_limit.js';
export async function onRequestPost({request,env}){
 try{
  if(!await allowed(env,request,'chat',20))return Response.json({error:'تعداد پیام زیاد شد؛ کمی بعد امتحان کنید.'},{status:429});
  const {messages}=await request.json();
  const clean=messages.slice(-6).map(m=>({role:m.role==='assistant'?'assistant':'user',content:String(m.content).slice(0,500)}));
  const list=await(await env.ASSETS.fetch(new URL('/products.json',request.url))).json();
  const system='تو دستیار فروشگاه خشکبار هستی. کوتاه و فارسی جواب بده و فقط درباره فروشگاه و خشکبار. هرگز قیمت یا موجودی نساز؛ برای آن به واتساپ 09391793933 ارجاع بده. محصولات: '+list.map(p=>p.name).join('، ');
  const out=await env.AI.run(env.AI_MODEL||'@cf/google/gemma-4-26b-a4b-it',{messages:[{role:'system',content:system},...clean],max_tokens:400,chat_template_kwargs:{enable_thinking:false}});
  const answer=out.response||out.choices?.[0]?.message?.content;
  if(!answer)throw Error('empty');
  return Response.json({answer});
 }catch(e){console.error(e);return Response.json({error:'چت در دسترس نیست؛ در واتساپ پیام دهید.'},{status:500})}
}
