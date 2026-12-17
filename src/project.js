export function project(code,cases){
 const files={
 'Program.cs':code,
 'InterviewDemo.csproj':`<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup><TargetFramework>net8.0</TargetFramework><OutputType>Exe</OutputType></PropertyGroup>
  <ItemGroup><Compile Remove="Tests/**/*.cs" /></ItemGroup>
</Project>`
 }
 if(!cases.length)return files
 const isInt=n=>Number.isInteger(n)&&n>=-2147483648&&n<=2147483647
 const methods=cases.map(({name,args,expected},i)=>{
  if(args.length!==2||!Array.isArray(args[0])||!args[0].every(isInt)||!isInt(args[1])||(expected!==null&&!Number.isSafeInteger(expected)))
    throw Error('Test '+(i+1)+': use [[integers], integer] and an integer or null result.')
  const call = `Program.MaxWindowSum(new int[] { ${args[0].join(', ')} }, ${args[1]})`
  const label = String(name || 'Example').replace(/[^a-zA-Z0-9]/g,'_').slice(0,50)
  const assertion = expected === null ? `Assert.Null(${call});` : `Assert.Equal<long?>(${expected}L, ${call});`
  return `    [Fact]
    public void Case_${i+1}_${label}() =>
        ${assertion}`
 })
 files['Tests/WindowTests.cs']='using Xunit;\n\npublic class WindowTests\n{\n'+methods.join('\n\n')+'\n}\n'
 files['Tests/Tests.csproj']=`<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup><TargetFramework>net8.0</TargetFramework><IsTestProject>true</IsTestProject></PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Microsoft.NET.Test.Sdk" Version="17.11.1" />
    <PackageReference Include="xunit" Version="2.9.2" />
    <PackageReference Include="xunit.runner.visualstudio" Version="2.8.2" PrivateAssets="all" />
    <ProjectReference Include="../InterviewDemo.csproj" />
  </ItemGroup>
</Project>`
 return files
}
