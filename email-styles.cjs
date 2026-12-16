const {parseDocument}=require('htmlparser2');
const serialize=require('dom-serializer').default;
const postcss=require('postcss');

function inlineEmailStyles(source){
  if(source.length>1500000||!/<style\b/i.test(source))return source;
  const root=parseDocument(source),nodes=[],styles=[];let count=0;
  const stack=[...root.children];
  while(stack.length&&count++<18000){const n=stack.pop();if(n.name==='style'){styles.push((n.children||[]).map(c=>c.data||'').join(''));continue}if(n.attribs)nodes.push(n);if(n.children)stack.push(...n.children)}
  if(stack.length||!styles.length)return source;
  const sheet=styles.reverse().join('\n');if(sheet.length>64000)return source;
  let ast;try{ast=postcss.parse(sheet)}catch{return source}
  const allowed=new Set('color background background-color font-family font-size font-weight line-height text-align text-decoration padding padding-top padding-bottom padding-left padding-right margin margin-top margin-bottom border border-radius width max-width height max-height display visibility white-space border-collapse vertical-align letter-spacing'.split(' '));
  const rules=[];
  for(const rule of ast.nodes||[]){
    if(rule.type!=='rule'||rules.length>=250)continue;
    const decl=(rule.nodes||[]).filter(d=>d.type==='decl'&&allowed.has(d.prop.toLowerCase())&&d.value.length<=200&&!/[{}<>]/.test(d.value)&&!/(?:url|expression|var|attr)\s*\(/i.test(d.value)).map(d=>d.prop.toLowerCase()+':'+d.value).join(';');
    if(!decl)continue;
    for(const selector of rule.selectors||[]){const tokens=selector.trim().split(/\s+/);if(rules.length>=250||tokens.length>4||!tokens.every(t=>/^(?:[a-z][\w-]*|\*)?(?:[.#][\w-]+)*$/i.test(t)&&t))continue;
      const weight=(selector.match(/#/g)||[]).length*100+(selector.match(/\./g)||[]).length*10+tokens.filter(t=>/^[a-z]/i.test(t)).length;
      rules.push({tokens,decl,weight});
    }
  }
  if(nodes.length*rules.length>1500000)return source;
  rules.sort((a,b)=>a.weight-b.weight);
  function simple(node,token){if(!node?.attribs)return false;const tag=token.match(/^[a-z][\w-]*/i);if(tag&&node.name!==tag[0].toLowerCase())return false;const classes=String(node.attribs.class||'').split(/\s+/);for(const m of token.matchAll(/([.#])([\w-]+)/g)){if(m[1]==='.'?!classes.includes(m[2]):node.attribs.id!==m[2])return false}return true}
  function match(node,tokens){let i=tokens.length-1;if(!simple(node,tokens[i]))return false;while(--i>=0){node=node.parent;while(node&&!simple(node,tokens[i]))node=node.parent;if(!node)return false}return true}
  for(const node of nodes){const matched=rules.filter(r=>match(node,r.tokens));if(matched.length)node.attribs.style=matched.map(r=>r.decl).join(';')+';'+(node.attribs.style||'')}
  return serialize(root);
}
module.exports=inlineEmailStyles;