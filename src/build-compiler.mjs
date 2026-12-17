import fs from 'node:fs'
import {gzipSync} from 'node:zlib'
import {transformSync} from 'esbuild'
const dir = './node_modules/typescript/lib/'
const library = {'console.d.ts':'declare const console: { log(...values: unknown[]): void };'}
function include(name) {
  const file = 'lib.'+name+'.d.ts'
  if(library[file])return
  const content=fs.readFileSync(dir+file,'utf8')
  library[file]=content.replace(/\/\*[\s\S]*?\*\//g,'')
  for(const m of content.matchAll(/<reference lib="([^"]+)"/g))include(m[1])
}
include('es2022')
const compiler=fs.readFileSync(dir+'typescript.js','utf8')
const code=compiler+'\n;const library='+JSON.stringify(library)+';\n'+fs.readFileSync('compiler.js','utf8')
const min=transformSync(code,{minify:true,target:'es2022',legalComments:'inline'}).code
fs.writeFileSync('../ts-engine.bin',gzipSync(min,{level:9}))
const w={postMessage:console.log}
new Function('self', min)(w)
w.onmessage({data:'const list: number[] = [1, 3]; console.log(Math.max(...list))'})
w.onmessage({data:'const x: string = 2;'})
