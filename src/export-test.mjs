import {project} from './project.js'
import {tasks,cs} from './examples.js'
import fs from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {execFileSync} from 'node:child_process'
const cwd=fs.mkdtempSync(join(tmpdir(),'window-tests-'))
try {
  fs.mkdirSync(join(cwd,'Tests'))
  const cases=tasks.window.tests.slice(0,-1).map(([name,args,expected])=>({name,args,expected}))
  for(const [f,v] of Object.entries(project(cs,cases)))fs.writeFileSync(join(cwd,f),v)
  execFileSync('dotnet',['test','Tests'],{cwd,stdio:'inherit'})
} finally {fs.rmSync(cwd,{recursive:true,force:true})}
