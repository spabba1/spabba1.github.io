import {basicSetup,EditorView} from 'codemirror'
import {javascript} from '@codemirror/lang-javascript'
import {sql,SQLite} from '@codemirror/lang-sql'
import {csharp} from '@replit/codemirror-lang-csharp'
import {oneDark} from '@codemirror/theme-one-dark'
import {zipSync,strToU8} from 'fflate'
const $=s=>document.querySelector(s)
const files=[
['orders.sql',sql({dialect:SQLite}),`SELECT customer, SUM(amount) AS total
FROM orders
WHERE status = 'Paid'
GROUP BY customer
ORDER BY total DESC;`,'SQLite · orders(id, customer, amount, status) has six rows. Each run starts fresh. Try SELECT * FROM orders, then find customers who paid at least 100. Results show up to 100 rows per statement.'],
['two-sum.js',javascript(),`function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const other = target - nums[i];
    if (seen.has(other)) return [seen.get(other), i];
    seen.set(nums[i], i);
  }
  return [];
}
console.log(twoSum([2, 7, 11, 15], 9));
console.log(twoSum([3, 3], 6));`,'Find two indices whose values add up to the target. Try duplicates, negative numbers, and no match. Use console.log to display results. Code runs in a temporary worker with a three-second limit.'],
['Program.cs',csharp(),`using System;
using System.Collections.Generic;

public class Program
{
    public static void Main()
    {
        int[] ids = { 12, 7, 42, 7, 12 };
        var seen = new HashSet<int>();
        foreach (int id in ids)
        {
            if (!seen.Add(id))
            {
                Console.WriteLine("First duplicate: " + id);
                return;
            }
        }
        Console.WriteLine("All IDs are unique");
    }
}`,'Find the first repeated ID in one pass. Change the input and test the all-unique case. For an online run, copy the code and paste it into .NET Fiddle. Only share nonconfidential code.']]
let docs=files.map(f=>f[2]),index,view,worker,timer
const out=$('#out'),buttons=document.querySelectorAll('.tabs button')
function stop(){clearTimeout(timer);worker?.terminate();worker=null}
function show(i){
 stop()
 if(view){docs[index]=view.state.doc.toString();view.destroy()}
 index=i
 const [name,mode,,help]=files[i]
 buttons.forEach((b,n)=>b.setAttribute('aria-pressed',n===i))
 $('#file').textContent=name;$('#help').textContent=help
 $('#run').textContent=i===2?'Download VS Code project':'Run code'
 $('#fiddle').hidden=i!==2;$('#keys').hidden=i===2
 $('#label').textContent=i===2?'Run locally':'Output'
 out.textContent=i===2?'Extract the ZIP, open the folder in VS Code, and run dotnet run in the terminal with the .NET 8 SDK installed.':'Ready to run.'
 view=new EditorView({doc:docs[i],extensions:[basicSetup,oneDark,mode,EditorView.lineWrapping,EditorView.contentAttributes.of({'aria-label':name})],parent:$('#editor')})
}
buttons.forEach((b,i)=>b.onclick=()=>show(i));show(0)
function edit(text){view.dispatch({changes:{from:0,to:view.state.doc.length,insert:text}});view.focus()}
$('#blank').onclick=()=>edit('')
$('#reset').onclick=()=>{edit(files[index][2]);show(index)}
$('#copyCode').onclick=async()=>{try{await navigator.clipboard.writeText(view.state.doc.toString());$('#copyCode').textContent='Copied';setTimeout(()=>$('#copyCode').textContent='Copy',1500)}catch{view.dispatch({selection:{anchor:0,head:view.state.doc.length}});view.focus()}}
function download(name,data){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data]));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
$('#save').onclick=()=>download(files[index][0],view.state.doc.toString())
function run(){
 stop()
 const code=view.state.doc.toString()
 if(index===2)return download('InterviewDemo.zip',zipSync({'Program.cs':strToU8(code),'InterviewDemo.csproj':strToU8('<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><TargetFramework>net8.0</TargetFramework><OutputType>Exe</OutputType></PropertyGroup></Project>')}))
 if(!code.trim()){out.textContent='Enter code first.';return}
 out.textContent='Running…'
 const finish=msg=>{stop();out.textContent=msg}
 try{
 if(index===0)worker=new Worker('query.js')
 else{
 const source=`const lines=[];console.log=(...a)=>{if(lines.length<200)lines.push(a.map(x=>typeof x==='object'?JSON.stringify(x):String(x)).join(' '))};
 try{\n`+code+'\n;postMessage(lines.join("\\n")||"Finished without output.")}catch(err){postMessage(String(err))}'
 const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}))
 worker=new Worker(url);URL.revokeObjectURL(url)
 }
 worker.onerror=e=>{e.preventDefault();finish(e.message||'Execution failed. Check the syntax.')}
 worker.onmessage=({data})=>{
 if(index===1||typeof data==='string'){finish(String(data));return}
 finish(data.length?'':'Statement completed. No rows returned.')
 for(const result of data){
 const table=document.createElement('table')
 for(const row of [result.columns,...result.values]){
 let tr=table.insertRow()
 for(const value of row)tr.insertCell().textContent=value??'NULL'
 }
 out.append(table,document.createTextNode(result.count+' rows returned.'))
 }
 }
 if(!index)worker.postMessage(code)
 timer=setTimeout(()=>finish('Time limit reached. Try a smaller input.'),index?3000:8000)
 }catch(e){finish(String(e))}
}
$('#run').onclick=run
document.addEventListener('keydown',e=>{if(index!==2&&(e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();run()}})
