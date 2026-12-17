const $=s=>document.querySelector(s)
const jobs=[
['Jan 2023 – Present','Corteva Agriscience','Senior Software Engineer · Teknatio','I develop NGS Genomics, an internal research platform that helps laboratory teams track samples and results. I build Angular 18 interfaces and ASP.NET Core APIs, tune SQL queries, and support releases on Azure.', ''],
['Apr 2020 – Dec 2022','AIG · Best Buy claims portal','Senior Software Engineer · Teknatio','I maintained React and Redux claims screens while developing Angular features backed by .NET APIs. I traced performance issues through the UI, LINQ queries, and SQL Server.','I worked with Azure API Management and token-based authorization to secure services. Cypress and MSTest checks ran in Azure DevOps to catch regressions in claims workflows.'],
['Oct 2019 – Mar 2020','University Hospitals','Senior Software Engineer · Teknatio','I built a clinical order dashboard using Angular and ASP.NET Core and integrated order data with HL7 and FHIR-aligned interfaces.','I worked with the Rhapsody integration engine, validated messages, and implemented role-based access and data retention workflows.'],
['Nov 2017 – Sep 2019','Commonwealth of Pennsylvania','.NET Developer · Sysvantage','I migrated workforce services from Web Forms to MVC and tuned SQL Server procedures and indexes for participant and agency records.','I supported production issues, added validation to API and WCF services, and reviewed implementation changes with the team.'],
['Apr 2017 – Nov 2017','State of Alaska · Transportation','Analyst / Programmer III','I developed transportation and employee travel features using ASP.NET Core, Angular, and SQL Server.','I integrated ArcGIS REST services, secured endpoints with JWT and roles, and built SSIS packages.']]
const highlights = [
 ['NGS Genomics · Configurable forms','Different teams need different fields and validation rules. I built reusable Angular forms that read configuration from the API. Signals and computed values keep field visibility and validation feedback in sync as users work. Teams can share a screen while retaining their own rules.'],
 ['Data quality · Catching conflicts early','I worked on a check for duplicate identifiers across related records. The API flags conflicts before a batch can move forward, giving users a chance to correct the data. I also contributed to WPF and XAML enhancements for desktop batch monitoring.'],
 ['FARM and CP Sample Shop · Global ordering','Previously, I helped researchers around the world order crop samples and seed materials. I migrated Angular applications from version 9 to 14 and then 16, resolving compatibility issues in third-party libraries and updating APIs along the way.'],
 ['Architecture · From browser to database','Angular sends JSON to an ASP.NET Core API secured with JWT and role-based access. A service layer applies business rules. Repositories use EF Core Code First and LINQ to access SQL Server and Azure SQL. Keeping rules outside controllers makes them easier to test independently.'],
 ['Performance · Diagnosing slow queries','I trace slow requests from API timings to the SQL they generate. I compare estimated and actual row counts in execution plans, inspect reads and joins, and test narrower projections or targeted indexes. I compare latency, logical reads, and write costs under the same workload before recommending a change.'],
 ['Azure · Delivery and AI','I integrated an Angular chat interface with Azure OpenAI through an authorized .NET endpoint. I also maintain Azure DevOps pipelines for automated tests, release validation, and blue-green deployments in staging.']
]
for(const [i,[date,name,role,description,more]] of jobs.entries()){
 const topics=i===0?highlights:[['Engineering details',more]]
 const html=topics.map(([title,text])=>'<details><summary>'+title+'</summary><p>'+text+'</p></details>').join('')
 $('#jobs').insertAdjacentHTML('beforeend','<div class="job"><time>'+date+'</time><div><h3>'+name+'</h3><div class="role">'+role+'</div><p>'+description+'</p>'+html+'</div></div>')
}
const cases=[
['Notification delivery','How many workers can absorb a traffic spike?','API|Queue|Workers','Requests per second',100,5000,100,1200,'Worker count',1,50,1,8,(r,w)=>{const d=r-w*100;return d>0?(d*60).toLocaleString()+' queued after 1 minute. Use at least '+Math.ceil(r/100)+' workers to keep up.':(-d)+' requests/sec of spare capacity.'},'Each worker handles 100 requests/sec. Assume an empty queue and steady traffic.','Persist the event before acknowledging it. Use an idempotency key so retries cannot send the same notification twice. Move repeated failures to a dead-letter queue.'],
['Catalog read cache','How much database traffic can a cache remove?','Client|API & cache|Database','Reads per second',100,10000,100,4000,'Cache hit rate (%)',0,100,1,85,(r,h)=>Math.round(r*(100-h)/100).toLocaleString()+' database reads/sec · '+(2*h/100+42*(100-h)/100).toFixed(1)+' ms average latency.','A cache hit takes 2 ms. A miss takes 42 ms including the database call.','Use cache-aside with an expiry and invalidate on updates. Stagger expirations and combine concurrent misses for the same key to limit bursts against the database.']]
for(const [title,desc,path,...v] of cases){
 const a=document.createElement('article');$('#cases').append(a)
 a.innerHTML='<h3>'+title+'</h3><p>'+desc+'</p><div class="flow">'+path.split('|').map(t=>'<span>'+t+'</span>').join('<i></i>')+'</div>'
 for(let i of [0,5])a.innerHTML+='<label>'+v[i]+'<b></b><input type="range" min="'+v[i+1]+'" max="'+v[i+2]+'" step="'+v[i+3]+'" value="'+v[i+4]+'"></label>'
 a.innerHTML+='<output></output><small>'+v[11]+'</small><details><summary>Failure handling</summary><p>'+v[12]+'</p></details>'
 a.oninput=()=>{let values=Array.from(a.querySelectorAll('input'),el=>{el.previousElementSibling.textContent=(+el.value).toLocaleString();return +el.value});a.querySelector('output').textContent=v[10](...values)};a.oninput()
}
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'))
$('nav').onclick=()=>{if($('nav.open'))$('#menu').click()}
for(const b of document.querySelectorAll('#filters button'))b.onclick=()=>{
 $('#filters [aria-pressed=true]').setAttribute('aria-pressed',false)
 b.setAttribute('aria-pressed',true)
 document.querySelectorAll('[data-kind]').forEach(a=>a.hidden=b.textContent!='All'&&!a.dataset.kind.includes(b.textContent))
}
for(let h of [36,59,48,75,62,94,83])$('#chart').innerHTML+='<i style="height:'+h+'%"></i>'
const examples=[
['EF Core','Read a sample queue','Select only the fields shown in the queue and limit the response to 25 rows.',`var queue = await db.Samples
    .Where(s => s.Status == "Pending")
    .OrderBy(s => s.CreatedUtc)
    .ThenBy(s => s.Id)
    .Select(s => new { s.Id, s.CreatedUtc })
    .Take(25)
    .ToListAsync(cancellationToken);`],
['C# API','Find a sample by ID','A minimal ASP.NET Core endpoint returns a small response or HTTP 404 when no matching sample exists.',`app.MapGet("/samples/{id:int}", async (
    int id, LabDbContext db, CancellationToken ct) =>
{
    var row = await db.Samples
        .Where(s => s.Id == id)
        .Select(s => new { s.Id, s.Status })
        .SingleOrDefaultAsync(ct);

    return row is null ? Results.NotFound() : Results.Ok(row);
});`],
['Angular','Filter without another request','A computed signal updates the visible queue when the data or the selected status changes.',`import { computed, signal } from '@angular/core';

type Sample = { id: number; status: string };
const samples = signal<Sample[]>([]);
const filter = signal('Pending');
const visible = computed(() =>
  samples().filter(s => s.status === filter())
);`]]
for(const [label,title,desc,code] of examples){
 const b=document.createElement('button');b.textContent=label;$('.tabs').append(b)
 b.onclick=()=>{for(const t of $('.tabs').children)t.setAttribute('aria-pressed',t===b)
 $('.snippet h3').textContent=title;$('.snippet p').textContent=desc;$('code').textContent=code;$('#copy').textContent='Copy code'}
}
$('.tabs button').click()
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('code').textContent);$('#copy').textContent='Copied'}catch{let r=document.createRange();r.selectNodeContents($('code'));getSelection().removeAllRanges();getSelection().addRange(r);$('#copy').textContent='Selected'}}
const dialog=$('dialog'),panel=$('#panel')
$('#close').onclick=()=>dialog.close()
$('#details').onclick=()=>{panel.innerHTML='<h2>LabBridge</h2><p>Personal project · In development</p><h3>Working locally</h3><p>The ASP.NET Core API connects to SQL Server. An Azure Functions host runs a timer trigger for scheduled work.</p><h3>Next steps</h3><p>Store incoming JSON in Azure Blob Storage, queue processing jobs, and show progress in Angular. The demo illustrates the intended flow.</p><button class="btn primary">Try interactive demo</button>';panel.querySelector('button').onclick=demo;dialog.showModal()}
function demo(){
 panel.innerHTML='<h2>LabBridge</h2><p>Browser simulation with fictional samples. No data is sent to Azure.</p><label for="sample">Select a sample</label><div class="select"><select id="sample"><option>LB-101 · Soil</option><option>LB-102 · Leaf</option><option>LB-103 · Seed</option></select></div><ol aria-live="polite"></ol><button class="btn primary">Register sample</button>'
 const select=$('#sample'),next=panel.querySelector('button')
 let step=0
 next.onclick=()=>{
 if(step===4){demo();return}
 select.disabled=true
 const id=select.value.slice(0,6)
 $('ol').innerHTML+='<li class="done">'+[id+' registered in SQL Server.',id+'.json saved to Blob Storage.','Processing job queued for '+id+'.','Azure Function processed '+id+'. Status updated to complete.'][step]+'</li>'
 next.textContent=['Save JSON','Queue job','Run worker','Start over'][step++]
 }
 if(!dialog.open)dialog.showModal()
}
$('#demo').onclick=demo
// A torus knot drawn as a rotating field of luminous points.
const cv=$('canvas'),ctx=cv.getContext('2d'),{sin,cos,PI}=Math
const dots=[],stars=Array.from({length:320},()=>[Math.random()-.5,Math.random()-.5,Math.random()])
for(let i=0;i<500;i++){
 let t=i*2*PI/500,r=2+.8*cos(3*t),a=2*t-.36
 for(let j=0;j<76;j++){
 let q=j*PI/38+t*2,rad=r+.74*cos(q)
 dots.push([rad*cos(a),rad*sin(a),1.16*sin(3*t)+.74*sin(q),q,t])
 }}
let angle=0,tilt=0,paused=matchMedia('(prefers-reduced-motion:reduce)').matches,last=0
function draw(){
 const w=cv.width,h=cv.height,k=Math.min(w,h)/8.15
 ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter'
 for(const [x,y,s] of stars){ctx.fillStyle='rgba(88,156,255,'+s*.68+')';ctx.fillRect(w*(x+.5),h*(y+.5),s*3,s*3)}
 const rot=.72+tilt+.13*sin(angle),c=cos(rot),s=sin(rot),u=cos(angle*.22),v=sin(angle*.22)
 const palette=['#1133a0','#1947b6','#235ad3','#307fea','#419bf9','#53c4ff','#81e7ff','#bcf6ff']
 for(const [x,y,z,q,t] of dots){
 let X=x*u-y*v,Y=x*v+y*u,Z=Y*s+z*c
 const light=(cos(q+angle*2)+1)*.5
 const level=Math.min(7,Math.max(0,Math.floor(2.3+Z*.84+light*2+sin(t*3+angle))))
 ctx.globalAlpha=.45+light*.44
 ctx.fillStyle=palette[level]
 let size=k*(.019+.009*light+level*.0019)
 ctx.fillRect(w*.5+X*k,h*.5+(Y*c-z*s)*k,size,size)
 }
 ctx.globalAlpha=1
}
function resize(){cv.width=cv.clientWidth*2;cv.height=cv.clientHeight*2;draw()}
window.addEventListener('resize',resize);resize()
function tick(now){if(paused)return;if(cv.getBoundingClientRect().bottom>0&&now-last>55){angle+=.011;draw();last=now}requestAnimationFrame(tick)}
cv.onpointermove=e=>{if(!paused)tilt=(e.offsetY/cv.clientHeight-.5)*.38}
function toggle(){ $('#pause').textContent=paused?'▷':'Ⅱ';$('#pause').setAttribute('aria-label',paused?'Play animation':'Pause animation');if(!paused)requestAnimationFrame(tick)}
$('#pause').onclick=()=>{paused=!paused;toggle()};toggle()
