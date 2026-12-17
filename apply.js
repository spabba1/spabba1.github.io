const el=id=>document.getElementById(id),v=id=>el(id).value.trim(),enc=encodeURIComponent
function update(){
 const q=enc(v('role')+' '+v('company')),l=enc(v('location'))
 el('jobs').href='https://www.linkedin.com/jobs/search/?keywords='+q+'&location='+l+'&f_JT='+v('kind')
 el('indeed').href='https://www.indeed.com/jobs?q='+q+'&l='+l+'&jt='+(v('kind')==='F'?'fulltime':'contract')
 el('portal').hidden=true
 try{const u=new URL(v('posting'));if(u.protocol==='https:'){el('portal').href=u.href;el('portal').hidden=false}}catch{}
}
function draft(){
 const org=v('company')?' at '+v('company'):''
 el('message').value=`Dear Hiring Team,

I’m applying for the ${v('kind')==='F'?'full-time':'contract'} ${v('role')} position${org}. I bring over 10 years of experience building enterprise applications with C#, SQL Server, and modern web frameworks.

At Corteva, I build Angular 18 interfaces and ASP.NET Core APIs for research teams. I developed configurable forms and validation checks that help users catch data conflicts earlier. I also helped modernize global ordering applications and integrated Azure OpenAI through a secured .NET API.

I’d welcome a conversation about your engineering priorities and how I could contribute.

Portfolio: ${new URL('./',location.href).href}
GitHub: https://github.com/spabba1

Best regards,
Shivasai Goud Pabba
(717) 745-7320`
}
document.addEventListener('input',update);update();draft()
el('write').onclick=draft
el('copytext').onclick=async()=>{try{await navigator.clipboard.writeText(v('message'));el('copytext').textContent='Copied';setTimeout(()=>el('copytext').textContent='Copy text',1600)}catch{el('message').select()}}
el('mail').onclick=()=>{if(el('email').reportValidity())location.href='mailto:'+enc(v('email'))+'?subject='+enc('Application for '+v('role')+' | Shivasai Pabba')+'&body='+enc(v('message'))}
