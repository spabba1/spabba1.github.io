import {test} from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {tasks,template,cs} from './examples.js'
import {project} from './project.js'

const compiler = {postMessage(message){this.result=message}}
vm.runInNewContext(gunzipSync(readFileSync('../ts-engine.bin')).toString(),{self:compiler})
function compile(source){
 compiler.onmessage({data:source})
 return compiler.result
}
for(const typed of [true,false]){
 for(const task of Object.values(tasks)){
  const source=template(task,typed)
  const result=typed?compile(source):{output:source}
  assert.ok(!result.error,result.error)
  for(const [name,args,expected] of task.tests){
   test((typed?'TypeScript':'JavaScript')+' '+task.fn+' / '+name,()=>{
    const actual=vm.runInNewContext(result.output+'\n'+task.fn+'(...args)',{args},{timeout:1000})
    assert.deepEqual(JSON.parse(JSON.stringify(actual)),expected)
   })
  }
 }
}
test('compiler catches type mismatches',()=>assert.match(compile('const n: number = "zero";').error,/TS2322/))
test('C# test export rejects non-numeric arguments',()=>assert.throws(()=>project(cs,[{args:[['x'],2],expected:null}])))
