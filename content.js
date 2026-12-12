const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e};
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'');
const load=n=>fetch(`content/${n}.json`,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>(d.items||[]).map(p=>({...p,type:n,url:`post.html?type=${n}&id=${encodeURIComponent(slug(p.title))}`})).sort((a,b)=>b.date.localeCompare(a.date)));
const day=s=>new Date(s.slice(0,10)+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
const pic=(src,c,alt)=>{const i=el('img',c);i.src=src;i.alt=alt;return i};
function card(p){const a=el('a','card');a.href=p.url;if(p.cover)a.append(pic(p.cover,'card-img',''));
 const b=el('div','card-body');b.append(el('p','post-meta',[p.category,day(p.date)].filter(Boolean).join(', ')),el('h3','',p.title),el('p','',p.summary),el('span','text-link','Read more'));a.append(b);return a}
const fail=box=>box.append(el('p','','Nothing could be loaded. Please refresh.'));
const list=document.querySelector('[data-list]');
if(list)load(list.dataset.list).then(a=>a.length?list.append(...a.map(card)):list.append(el('p','','New writing is on its way.'))).catch(()=>fail(list));
const latest=document.getElementById('latest');
if(latest)Promise.all([load('posts'),load('stories')]).then(a=>latest.append(...a.flat().sort((x,y)=>y.date.localeCompare(x.date)).slice(0,3).map(card))).catch(()=>fail(latest));
const post=document.getElementById('post');
if(post){const q=new URLSearchParams(location.search),type=q.get('type')==='stories'?'stories':'posts';
 load(type).then(a=>{const p=a.find(x=>slug(x.title)===q.get('id'));if(!p){post.append(el('h1','','This page was not found'));return}
  document.title=p.title+' | Z. Beni';if(p.cover)post.append(pic(p.cover,'post-cover',''));
  const back=el('a','text-link',type==='posts'?'Back to the blog':'Back to Beni-diction');back.href=type==='posts'?'blog.html':'beni-diction.html';
  const body=el('article','post-body');body.innerHTML=marked.parse(p.body||'');
  post.append(el('p','post-meta',[p.category,day(p.date)].filter(Boolean).join(', ')),el('h1','',p.title),el('p','lead',p.summary),body,back)}).catch(()=>fail(post))}
