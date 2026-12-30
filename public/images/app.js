const SHOP='خشکبار شاد',PHONE='09391793933',WA='989391793933';
const $=s=>document.querySelector(s),page=document.body.dataset.page,app=$('#app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const wa=t=>`https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
let cart=[];try{cart=JSON.parse(localStorage.cart||'[]')}catch{}
const nav={index:'خانه',products:'محصولات',about:'درباره ما',contact:'تماس با ما',reviews:'نظرات',faq:'سؤالات'};
document.body.insertAdjacentHTML('afterbegin','<header>'+Object.entries(nav).map(([k,v])=>`<a class="${k==page?'on':''}" href="${k}.html">${v}</a>`).join('')+'</header>');
document.body.insertAdjacentHTML('beforeend',`<footer>${SHOP}<br><a href="tel:${PHONE}">${PHONE}</a></footer>
<a id="fw" class="btn wa float" href="${wa('سلام، سؤالی دارم')}">واتساپ</a><button id="fc" class="float">چت هوشمند</button>
<div id="chat" hidden><div id="log">سلام! درباره محصولات بپرسید.</div><form id="cf"><input id="q" required maxlength="300" placeholder="پیام شما"><button>ارسال</button></form></div>`);
const api=async(url,o={})=>{const r=await fetch(url,o);if(!r.ok)throw Error((await r.json().catch(()=>({}))).error||'خطا در ارتباط');return r.json()};
const post=(url,body,headers={})=>api(url,{method:'POST',headers:{'content-type':'application/json',...headers},body:JSON.stringify(body)});
const history=[];
$('#fc').onclick=()=>$('#chat').hidden=!$('#chat').hidden;
$('#cf').onsubmit=async e=>{e.preventDefault();const q=$('#q').value;$('#q').value='';const log=$('#log');log.append('\n\nشما: '+q);history.push({role:'user',content:q});
 try{const{answer}=await post('/api/chat',{messages:history.slice(-6)});history.push({role:'assistant',content:answer});log.append('\n\nدستیار: '+answer)}catch(x){history.pop();log.append('\n\n'+x.message)}log.scrollTop=log.scrollHeight};
const img=(src,n,c='')=>`<img class="${c}" src="${esc(src)}" alt="${esc(n)}" loading="lazy" onerror="this.onerror=null;this.src='icon.svg'">`;
const card=p=>`<div class="card"><a href="product.html?id=${p.id}">${img(p.images[0],p.name)}<br><b>${esc(p.name)}</b></a></div>`;
const save=()=>{try{localStorage.cart=JSON.stringify(cart)}catch{}showCart()};
function showCart(){const el=$('#cart');if(!el)return;el.innerHTML=cart.length?`<div class="card"><b>سبد استعلام</b><br>${cart.map((c,i)=>`${esc(c)} <button data-del="${i}">حذف</button>`).join('<br>')}<br><a class="btn wa" href="${wa('سلام، قیمت این موارد را می‌خواهم:\n'+cart.join('\n'))}">ارسال همه در واتساپ</a></div>`:''}
document.addEventListener('click',e=>{const d=e.target.dataset.del;if(d!==undefined){cart.splice(d,1);save()}});
async function render(){
 const P=['index','products','product'].includes(page)?await api('products.json'):[];
 const h=`<h1>${nav[page]||''}</h1>`;
 if(page=='index')app.innerHTML=`<div class="hero"><h1>${SHOP}</h1><p>پسته، آجیل و میوه خشک تازه</p><a class="btn" href="products.html">دیدن محصولات</a></div><h2>محصولات ویژه</h2><div class="grid">${P.filter(p=>p.featured).map(card).join('')}</div>`;
 if(page=='products'){app.innerHTML=h+`<input id="s" placeholder="جستجوی محصول"><select id="c"><option value="">همه دسته‌ها</option>${[...new Set(P.map(p=>p.category))].map(c=>`<option>${esc(c)}</option>`).join('')}</select><div class="grid" id="g"></div>`;
  const f=()=>$('#g').innerHTML=P.filter(p=>p.name.includes($('#s').value.trim())&&(!$('#c').value||p.category==$('#c').value)).map(card).join('')||'محصولی پیدا نشد؛ عبارت دیگری بنویسید.';$('#s').oninput=$('#c').onchange=f;f()}
 if(page=='product'){const p=P.find(x=>x.id==new URLSearchParams(location.search).get('id'))||P[0];
  app.innerHTML=`<h1>${esc(p.name)}</h1>${p.images.map(i=>img(i,p.name,'big')).join(' ')}<p>${esc(p.description)}</p><select id="w">${p.weights.map(w=>`<option>${esc(w)}</option>`).join('')}</select><a class="btn wa" id="ask">استعلام قیمت در واتساپ</a><button id="add">افزودن به سبد استعلام</button><div id="cart"></div>`;
  const item=()=>`${p.name} - ${$('#w').value}`,link=()=>$('#ask').href=wa('سلام، قیمت '+item()+' را می‌خواهم.');$('#w').onchange=link;link();$('#add').onclick=()=>{cart.push(item());save()}}
 if(page=='products'){app.insertAdjacentHTML('beforeend','<div id="cart"></div>')}
 showCart();
 if(page=='about')app.innerHTML=h+`<p>در ${SHOP} خشکبار را با دقت انتخاب و بسته‌بندی می‌کنیم. (متن معرفی خود را اینجا بنویسید.)</p>`;
 if(page=='contact'){app.innerHTML=h+`<div class="card">تلفن: <a href="tel:${PHONE}">${PHONE}</a><br>آدرس: [آدرس فروشگاه]<br>ساعت کاری: [ساعت کاری]</div><form id="f"><input id="n" required placeholder="نام"><textarea id="m" required placeholder="پیام"></textarea><button>ارسال در واتساپ</button></form>`;
  $('#f').onsubmit=e=>{e.preventDefault();location.href=wa(`من ${$('#n').value} هستم.\n${$('#m').value}`)}}
 if(page=='faq')app.innerHTML=h+[['قیمت را چطور بدانم؟','از دکمه واتساپ استعلام بگیرید.'],['ارسال دارید؟','[شرایط ارسال را بنویسید]'],['خشکبار را چطور نگه دارم؟','در ظرف دربسته و جای خشک و خنک.']].map(([q,a])=>`<details class="card"><summary>${q}</summary>${a}</details>`).join('');
 if(page=='reviews'){app.innerHTML=h+`<form id="f"><input name="name" required maxlength="40" placeholder="نام"><select name="rating">${[5,4,3,2,1].map(n=>`<option value="${n}">${'★'.repeat(n)}</option>`).join('')}</select><textarea name="text" required maxlength="500" placeholder="نظر شما"></textarea><input class="hp" name="website" tabindex="-1" autocomplete="off"><button>ثبت نظر</button><p id="msg"></p></form><div id="list"></div>`;
  $('#f').onsubmit=async e=>{e.preventDefault();const f=e.target;try{await post('/api/reviews',Object.fromEntries(new FormData(f)));f.reset();$('#msg').textContent='نظر ثبت شد و پس از تأیید نمایش داده می‌شود.'}catch(x){$('#msg').textContent=x.message}};
  const r=await api('/api/reviews');$('#list').innerHTML=r.map(review).join('')||'اولین نظر را شما بنویسید.'}
 if(page=='admin'){app.innerHTML=h+`<form id="f"><input id="pw" type="password" placeholder="رمز مدیر"><button>ورود</button></form><div id="list"></div>`;
  const auth=()=>({'x-admin':$('#pw').value});
  const load=async()=>{try{const r=await api('/api/reviews?all=1',{headers:auth()});$('#list').innerHTML=r.map(x=>review(x)+`<button data-id="${x.id}" data-a="approve">${x.approved?'تأیید شده':'تأیید'}</button><button data-id="${x.id}" data-a="delete">حذف</button>`).join('')||'نظری نیست.'}catch(x){$('#list').textContent=x.message}};
  $('#f').onsubmit=e=>{e.preventDefault();load()};
  $('#list').onclick=async e=>{const{id,a}=e.target.dataset;if(a){await post('/api/reviews',{id,action:a},auth());load()}}}
}
const review=x=>`<div class="card"><b>${esc(x.name)}</b> ${'★'.repeat(x.rating)}<br>${esc(x.text)}</div>`;
render().catch(e=>app.insertAdjacentHTML('beforeend',`<p>${esc(e.message)}</p>`));
