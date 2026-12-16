const crypto=require('node:crypto');
function createLimiter({now=Date.now,maxKeys=20000}={}){
 const buckets=new Map();
 function take(key,limit,windowMs=60000,cost=1){const t=now();let b=buckets.get(key);if(b&&b.until<=t){buckets.delete(key);b=null}if(!b){if(buckets.size>=maxKeys){for(const [k,v] of buckets)if(v.until<=t)buckets.delete(k);if(buckets.size>=maxKeys)return {ok:false,retry:60,remaining:0}}b={used:0,until:t+windowMs};buckets.set(key,b)}if(b.used+cost>limit)return {ok:false,retry:Math.max(1,Math.ceil((b.until-t)/1000)),remaining:0};b.used+=cost;return {ok:true,retry:Math.max(1,Math.ceil((b.until-t)/1000)),remaining:limit-b.used}}
 return {take,sweep(){for(const [k,v] of buckets)if(v.until<=now())buckets.delete(k)},size:()=>buckets.size}
}
const hash=v=>crypto.createHash('sha256').update(String(v)).digest('hex');
function accountIdentity(a){return hash(JSON.stringify([a.imap.host.toLowerCase(),Number(a.imap.port),a.email.toLowerCase()]))}
function ipKey(ip){const s=String(ip||'unknown').toLowerCase();if(s.startsWith('::ffff:')&&s.includes('.'))return s.slice(7);return s}
function enforce(res,result){if(result.ok)return true;res.set('Retry-After',String(result.retry));res.status(429).json({error:'Limite de requisições atingido. Aguarde antes de tentar novamente.'});return false}
module.exports={createLimiter,accountIdentity,ipKey,enforce};