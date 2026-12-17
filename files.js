const github='https://github.com/spabba1/spabba1.github.io/'
const manager=!!document.querySelector("#admin")
const primary='resumes/Shivasai-Pabba-Resume.pdf'
const groups=[['resumes','Résumés','PDF or Word. Use a distinct file name for each version.'],['certifications','Certifications','PDF, PNG or JPG. Name each file with the credential, issuer and year, separated by double hyphens.'],['documents','Other documents','PDF, Word, PowerPoint, PNG or JPG. The filename becomes the link title.']]
function link(url,label){
 const a=document.createElement('a');a.href=url;a.textContent=label;a.target='_blank';a.rel='noopener';return a
}
async function listFiles(){
 let paths
 try{
 const r=await fetch('files.json',{cache:'no-cache'})
 if(!r.ok)throw Error()
 paths=(await r.json()).map(p=>p.replace(/^\//,''))
 }catch{
 if(manager)document.querySelector('#library').textContent='The file list is unavailable. Open the repository folders below.'
 else return
 }
 if(!manager){
 const current=paths.includes(primary)?primary:paths.find(p=>/^resumes\/[^/]+\.pdf$/i.test(p))
 document.querySelectorAll('[data-resume]').forEach(a=>{if(current)a.href=current.split('/').map(encodeURIComponent).join('/');else a.hidden=true})
 }
 const area=document.querySelector('#library')
 if(!area)return
 if(paths)area.replaceChildren()
 for(const [dir,title,hint] of groups){
 const matches=(paths||[]).filter(p=>p.startsWith(dir+'/')&&/\.(pdf|docx?|pptx?|png|jpe?g)$/i.test(p)&&(!(!manager&&p===primary)))
 if(!manager&&!matches.length)continue
 area.hidden=false
 const box=document.createElement('article'),h=document.createElement('h3');h.textContent=title;box.append(h)
 if(manager){
 const p=document.createElement('p');p.textContent=hint;box.append(p)
 const actions=document.createElement('div');actions.className='actions'
 const upload=link(github+'upload/main/'+dir,'Upload');upload.className='btn primary'
 actions.append(upload,link(github+'tree/main/'+dir,'Manage on GitHub'));box.append(actions)
 }
 for(const path of matches){
 const row=document.createElement('p'),encoded=path.split('/').map(encodeURIComponent).join('/')
 const title=path.split('/').pop().replace(/\.[^.]+$/,'').replaceAll('--',' · ').replace(/[-_]/g,' ')
 row.append(link(encoded,title))
 if(manager)row.append('  ·  ',link(github+'blob/main/'+encoded,'View or delete on GitHub'))
 box.append(row)
 }
 area.append(box)
 }
}
listFiles()
