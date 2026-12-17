import {basicSetup,EditorView} from 'codemirror'
import {javascript} from '@codemirror/lang-javascript'
import {sql,SQLite} from '@codemirror/lang-sql'
import {csharp} from '@replit/codemirror-lang-csharp'
import {oneDark} from '@codemirror/theme-one-dark'
import {gunzipSync,zipSync,strToU8} from 'fflate'
import {tasks,template,query,cs,duplicate} from './examples.js'
import {project} from './project.js'
const $=s=>document.querySelector(s)
const out=$('#out'), buttons=[...document.querySelectorAll('.tabs button')], dropdown=$('#exercise')
const langs=['TypeScript','JavaScript','SQL','C#']
const choices=['window','window','query','window']
const drafts=new Map()
let lang=0,view,task,state,worker,timer,version=0,compiler,aiVersion=0
function stop(){version++;clearTimeout(timer);worker?.terminate();worker=null}
function print(value,error=false){out.textContent=value;out.className=error?'error':''}
function clearResults(){
 stop()
 if(state)state.results=[]
 document.querySelectorAll('#rows .actual').forEach(c=>{c.textContent='—';c.className='actual'})
 $('#review').hidden=true;aiVersion++
 print(lang===3?'Download and extract the project. Run dotnet run in the extracted folder.'+(task.fn?' Run dotnet test Tests to execute the xUnit suite.':''):'Ready to run.')
}
function show(i){
 if(view){state.code=view.state.doc.toString();view.destroy()}
 lang=i
 const key=choices[i],id=i+'/'+key
 const options=i<2?Object.keys(tasks):i===2?['query']:['window','duplicate']
 const extra={
   query:{title:'SQL · Paid orders',code:query,help:'SQLite · orders(id, customer, amount, status) starts with six rows on every run. Return paid totals by customer in descending order. Up to 100 rows are displayed per statement.'},
   duplicate:{title:'Hash set · First duplicate',code:duplicate,help:'Find the first repeated ID. Download the C# project to run it in VS Code.'}
 }
 task=extra[key]||tasks[key]
 if(i===3&&key==='window')task={...task,code:cs,fn:'MaxWindowSum',tests:task.tests.slice(0,-1),help:'Find the maximum sum of k consecutive integers. Export your edited code and tests for .NET 8 and xUnit.'}
 dropdown.replaceChildren(...options.map(k=>new Option((extra[k]||tasks[k]).title,k)))
 dropdown.value=key
 buttons.forEach((b,n)=>b.setAttribute('aria-pressed',n===i))
 if(!drafts.has(id))drafts.set(id,{code:i<2?template(task,i===0):task.code,rows:defaults()})
 state=drafts.get(id)
 const name=[key+'.ts',key+'.js','orders.sql','Program.cs'][lang]
 $('#file').textContent=name;$('#help').textContent=task.help
 $('#run').textContent=i===3?'Download VS Code project':'Run code'
 $('#test').hidden=i===3;$('#keys').hidden=i===3;$('#fiddle').hidden=i!==3
 $('#run').disabled=$('#test').disabled=false
 $('#tests').hidden=!task.fn
 $('#label').textContent=i===3?'Run locally':'Output'
 $('#guide').textContent='Each row calls '+task.fn+' with a JSON array of arguments. '+(i===3?'Use [[integers], k] and an integer or null as the expected result.':'For example, '+JSON.stringify(task.tests?.[0]?.[1])+' passes the listed arguments in order. Enter expected values as JSON.')
 $('#advice').open=false
 view=new EditorView({doc:state.code,extensions:[basicSetup,oneDark,
 [javascript({typescript:true}),javascript(),sql({dialect:SQLite}),csharp()][i],
 EditorView.lineWrapping,EditorView.contentAttributes.of({'aria-label':name}),
 EditorView.updateListener.of(update=>{if(update.docChanged)clearResults()})],parent:$('#editor')})
 clearResults();render()
}
function defaults(){return (task.tests||[]).map(([name,args,expected])=>[name,JSON.stringify(args),JSON.stringify(expected)])}
buttons.forEach((b,i)=>b.onclick=()=>show(i))
dropdown.onchange=()=>{choices[lang]=dropdown.value;show(lang)}
function render(){
 const box=$('#rows');box.replaceChildren()
 if(!task.fn)return
 $('#count').textContent='('+state.rows.length+')'
 const table=document.createElement('table')
 table.innerHTML='<thead><tr><th>Name</th><th>Arguments</th><th>Expected</th><th>Actual</th><th>Remove</th></tr></thead>'
 const body=table.createTBody()
 state.rows.forEach((row,n)=>{
  const tr=body.insertRow()
  row.forEach((v,j)=>{
   const input=document.createElement('input');input.value=v;input.spellcheck=false
   input.setAttribute('aria-label',['Name','Arguments','Expected'][j]+' '+(n+1))
   input.oninput=()=>{row[j]=input.value;clearResults()}
   tr.insertCell().append(input)
  })
  const actual=tr.insertCell();actual.className='actual';actual.textContent='—'
  const remove=document.createElement('button');remove.textContent='×';remove.setAttribute('aria-label','Remove test '+(n+1))
  remove.onclick=()=>{state.rows.splice(n,1);clearResults();render()}
  tr.insertCell().append(remove)
 })
 box.append(table)
}
function parseRows(){
 if(!state.rows.length)throw Error('Add a test case first.')
 return state.rows.map(([name,a,b],i)=>{
  let args,expected
  try{args=JSON.parse(a);expected=JSON.parse(b)}catch{throw Error('Test '+(i+1)+': enter valid JSON in Arguments and Expected.')}
  if(!Array.isArray(args))throw Error('Test '+(i+1)+': arguments must be an array.')
  return {name:name||'Test '+(i+1),args,expected}
 })
}
$('#add').onclick=()=>{state.rows.push(['Custom '+(state.rows.length+1),'','']);clearResults();render();$('#rows tbody tr:last-child input').focus()}
$('#defaults').onclick=()=>{state.rows=defaults();clearResults();render()}
function edit(text){view.dispatch({changes:{from:0,to:view.state.doc.length,insert:text}});view.focus()}
$('#blank').onclick=()=>edit('')
$('#reset').onclick=()=>edit(lang<2?template(task,lang===0):task.code)
$('#focus').onclick=()=>{const active=document.body.classList.toggle('focus');$('#focus').setAttribute('aria-pressed',active);$('#focus').textContent=active?'Exit focus':'Focus mode';$('#advice').open=false;view.requestMeasure()}
async function copy(b,value,select){
 try{await navigator.clipboard.writeText(value);let old=b.textContent;b.textContent='Copied';setTimeout(()=>b.textContent=old,1300)}catch{select()}
}
$('#copyCode').onclick=e=>copy(e.currentTarget,view.state.doc.toString(),()=>{view.dispatch({selection:{anchor:0,head:view.state.doc.length}});view.focus()})
function download(name,data){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data]));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
$('#save').onclick=()=>download($('#file').textContent,view.state.doc.toString())
function launch(source){
 const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}))
 try{return new Worker(url)}finally{URL.revokeObjectURL(url)}
}
function fail(msg){stop();print(msg,true)}
function attach(limit,handler){
 const id=version
 worker.onerror=e=>{e.preventDefault();if(version===id)fail(e.message||'Execution failed. Check the syntax.')}
 worker.onmessage=e=>{if(version!==id)return;stop();try{handler(e.data)}catch(err){fail(String(err))}}
 timer=setTimeout(()=>fail('Time limit reached. Check for a loop or try a smaller input.'),limit)
}
async function run(tests){
 clearResults()
 const current=version
 try{
  const code=view.state.doc.toString()
  if(!code.trim())throw Error('Enter code first.')
  if(lang===3){
   const files=project(code,task.fn?parseRows():[])
   download('InterviewDemo.zip',zipSync(Object.fromEntries(Object.entries(files).map(([k,v])=>[k,strToU8(v)]))))
   return
  }
  if(lang===2){
   print('Running SQL…');worker=new Worker('query.js');attach(8000,data=>sqlResults(data,tests));worker.postMessage(code);return
  }
  const rows=tests?parseRows():[]
  if(!lang){
   print('Checking TypeScript…')
   if(!compiler){
    const response=await fetch('ts-engine.bin')
    if(!response.ok)throw Error('Could not load the TypeScript compiler.')
    compiler=gunzipSync(new Uint8Array(await response.arrayBuffer()))
   }
   if(current!==version)return
   worker=launch(compiler)
   attach(12000,data=>data.error?fail(data.error):execute(data.output,rows))
   worker.postMessage(code)
  }else execute(code,rows)
 }catch(e){if(current===version)fail(e.message)}
}
function execute(code,rows){
 print('Running…')
 // The user program runs in a disposable worker. No user input becomes HTML.
 const source=`"use strict";
 const logs=[];
 const format=x=>typeof x==='string'?x:JSON.stringify(x)??String(x);
 console.log=(...args)=>{if(logs.length<200)logs.push(args.map(format).join(' ').slice(0,3000))};
 const equal=(a,b)=>a===b || (a!=null&&b!=null&&typeof a==="object"&&typeof b==="object"&&Array.isArray(a)===Array.isArray(b)&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>Object.hasOwn(b,k)&&equal(a[k],b[k])));
 try {
   const executeSnippet=()=>{
     ${code}
     return ${rows.length?task.fn:'null'};
   };
   const fn=executeSnippet();
   const cases=${JSON.stringify(rows)};
   const results=cases.map(({args,expected})=>{
    try{const actual=fn(...args);return {pass:equal(actual,expected),value:(JSON.stringify(actual)??String(actual)).slice(0,1000)}}
    catch(e){return {pass:false,value:String(e)}}
   });
   postMessage({results,logs})
 }catch(e){postMessage({error:String(e)})}`
 worker=launch(source)
 attach(3000,data=>{
  if(data.error)return fail(data.error)
  if(!rows.length)return print(data.logs.join('\n')||'Finished without output. Use console.log to display values.')
  state.results=data.results
  const passed=data.results.filter(r=>r.pass).length
  const lines=data.results.map((r,i)=>{
    const cell=$('#rows tbody').rows[i].cells[3]
    cell.textContent=(r.pass?'Pass · ':'Fail · ')+r.value;cell.classList.add(r.pass?'pass':'error')
    return (r.pass?'PASS  ':'FAIL  ')+rows[i].name+(r.pass?'':' · expected '+JSON.stringify(rows[i].expected)+', got '+r.value)
  })
  print(passed+' / '+rows.length+' passed\n'+lines.join('\n'),passed!==rows.length)
  $('#tests').open=true
 })
}
function sqlResults(data,tests){
 if(typeof data==='string')return fail(data)
 const expected=[['Ava',180],['Leo',150],['Mia',40]]
 const pass=data.length===1&&JSON.stringify(data[0].values)===JSON.stringify(expected)
 print(tests?(pass?'PASS · Three paid totals in descending order.\n':'FAIL · Expected Ava 180, Leo 150, Mia 40 in that order.\n'):data.length?'':'Statement completed. No rows returned.',tests&&!pass)
 for(const result of data){
  const table=document.createElement('table')
  for(const row of [result.columns,...result.values]){
   const tr=table.insertRow()
   for(const v of row)tr.insertCell().textContent=v??'NULL'
  }
  out.append(table,document.createTextNode(result.count+' rows returned.'))
 }
}
$('#run').onclick=()=>run(false)
$('#test').onclick=()=>run(true)
document.addEventListener('keydown',e=>{if(lang!==3&&(e.ctrlKey||e.metaKey)&&e.key==='Enter'&&e.target!==$('#prompt')){e.preventDefault();run(e.shiftKey)}})
const fallback='Copy the reviewed prompt and paste it into ChatGPT. This page does not send your code to an external AI service.'
$('#prepare').onclick=async()=>{
 const id=++aiVersion
 $('#review').hidden=false;$('#answer').textContent='';$('#ask').hidden=true
 $('#prompt').value=['Act as a programming interview coach. '+$('#goal').value+'.',langs[lang]+' · '+task.title,task.help,view.state.doc.toString(),'Test cases (name, arguments, expected): '+JSON.stringify(state.rows),'Latest output: '+out.innerText.slice(0,2500)].join('\n\n')
 $('#aiStatus').textContent=fallback
 try{
  if(globalThis.LanguageModel&&await LanguageModel.availability()==='available'&&aiVersion===id){
   $('#ask').hidden=false;$('#aiStatus').textContent='The browser’s local AI model is ready. Review the prompt before asking.'
  }
 }catch{}
}
$('#ask').onclick=async()=>{
 const id=++aiVersion;let session
 $('#ask').disabled=true;$('#aiStatus').textContent='Generating feedback on this device…'
 try{
  session=await LanguageModel.create()
  const answer=await session.prompt($('#prompt').value)
  if(id===aiVersion){$('#answer').textContent=answer;$('#aiStatus').textContent='Check this suggestion against your tests.'}
 }catch{if(id===aiVersion)$('#aiStatus').textContent=fallback}
 finally{session?.destroy();$('#ask').disabled=false}
}
$('#copyPrompt').onclick=e=>copy(e.currentTarget,$('#prompt').value,()=>$('#prompt').select())
$('#goal').onchange=()=>{$('#review').hidden=true;aiVersion++}
show(0)
