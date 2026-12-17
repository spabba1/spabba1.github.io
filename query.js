importScripts('sql-asm.js')
onmessage=async({data})=>{
try{
const SQL=await initSqlJs(),db=new SQL.Database()
db.run("CREATE TABLE orders(id INTEGER PRIMARY KEY, customer TEXT, amount INTEGER, status TEXT); INSERT INTO orders VALUES (1,'Ava',120,'Paid'),(2,'Leo',80,'Paid'),(3,'Ava',60,'Paid'),(4,'Mia',140,'Pending'),(5,'Leo',70,'Paid'),(6,'Mia',40,'Paid')")
const result=db.exec(data)
postMessage(result.map(({columns,values})=>({columns,values:values.slice(0,100),count:values.length})))
db.close()
}catch(e){postMessage(String(e))}
}
