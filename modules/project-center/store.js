export const states=['planning','building','active','paused','archived'];
export const priorities=['low','normal','high','critical'];
export const categories=['commerce','directory','software','website','other'];
function str(v,max=250){return String(v??'').trim().slice(0,max)}
function url(v){if(!v)return '';const u=new URL(v);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)throw Error('URL');return u.href;}
export function normalize(x){if(!x||!str(x.name,150))throw Error('Name');return {id:/^[a-zA-Z0-9-]{1,100}$/.test(x.id??'')?x.id:crypto.randomUUID(),name:str(x.name,150),description:str(x.description,4000),status:states.includes(x.status)?x.status:'planning',priority:priorities.includes(x.priority)?x.priority:'normal',category:categories.includes(x.category)?x.category:'other',website:url(x.website),repository:url(x.repository),hosting:str(x.hosting),notes:str(x.notes,10000),updated:typeof x.updated==='string'&&!isNaN(Date.parse(x.updated))?x.updated:new Date().toISOString()};}
function key(user){if(user?.id==null)throw Error('Identity');return 'vebdash.project-center.v1.'+user.id;}
export function read(user){const raw=localStorage.getItem(key(user));if(raw===null)return [];const data=JSON.parse(raw);if(!Array.isArray(data)||data.length>1000)throw Error('Storage');return data.map(normalize);}
export function write(user,data){if(data.length>1000||new Set(data.map(x=>x.id)).size!==data.length)throw Error('Invalid data');localStorage.setItem(key(user),JSON.stringify(data.map(normalize)));}
