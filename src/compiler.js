// This runs in a dedicated worker. It compiles the snippet without executing it.
self.onmessage = ({data: source}) => {
  try {
    const input = 'example.ts'
    const opts = { strict: true, skipLibCheck: true, noEmitOnError: true,
      target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None, types: [] }
    const files = {...library, [input]:source}
    const host = {
      getSourceFile: (name, version) => files[name] === undefined ? undefined :
          ts.createSourceFile(name,files[name],version),
      getDefaultLibFileName: () => 'lib.es2022.d.ts',
      writeFile: (name, text) => { if(name==='example.js') output = text },
      getCurrentDirectory: () => '', getDirectories: () => [],
      getCanonicalFileName: name => name, useCaseSensitiveFileNames: () => true,
      fileExists: name => Object.hasOwn(files,name), readFile: name => files[name], getNewLine: () =>'\n'
    }
    let output = ''
    const program = ts.createProgram([input,'console.d.ts'],opts,host)
    const issues = ts.getPreEmitDiagnostics(program)
    if(issues.length) {
      const error = issues.slice(0,8).map(d => {
        const p = d.file?.getLineAndCharacterOfPosition(d.start)
        return (p ? 'Line '+(p.line+1)+', column '+(p.character+1)+' · ' : '') +
          'TS'+d.code+' '+ts.flattenDiagnosticMessageText(d.messageText,'\n')
      }).join('\n')
      self.postMessage({error})
    } else {
      program.emit()
      self.postMessage({output})
    }
  } catch(e){self.postMessage({error:String(e)})}
}
