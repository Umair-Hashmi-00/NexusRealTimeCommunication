import fs from 'node:fs/promises';
import path from 'node:path';
const file = path.resolve('data/store.json');
let state = { users: [], files: [] };
export async function loadStore(){
  try { state = JSON.parse(await fs.readFile(file,'utf8')); }
  catch { await fs.mkdir(path.dirname(file),{recursive:true}); await saveStore(); }
}
export function db(){ return state; }
export async function saveStore(){ await fs.mkdir(path.dirname(file),{recursive:true}); await fs.writeFile(file,JSON.stringify(state,null,2)); }
