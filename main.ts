import F from'node:fs';const e=process.env,I=e.MAKEFUN_INPUT_DIR??'/input',O=e.MAKEFUN_OUTPUT_DIR??'/output';
const C=s=>String.fromCharCode(s),T=/\s*(?:(\d+\.?\d*)|"((?:[^"]|"")*)"|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?!\w)|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.replace(/\$/g,'').charCodeAt(0)-64,+s.match(/\d+/)[0]];
const isE=v=>/^#(DIV\/0!|VALUE!|REF!|NAME\?|N\/A|NUM!|CIRC!)$/.test(v);
let DD;
function parse(s){DD=new Set();const ts=[];let m,i=0;T.lastIndex=0;while(m=T.exec(s))ts.push(m);
const op=v=>ts[i]?.[5]===v,bin=(n,ops)=>()=>{let a=n();while(ops.includes(ts[i]?.[5]))a=['b',ts[i++][5],a,n()];return a;};
const prim=()=>{const t=ts[i++];if(!t)return['l',null];if(t[1])return['l',+t[1]];if(t[2])return['l',t[2].replace(/""/g,'"')];
if(t[3]){let p=t[3].split(':'),[a,b]=at(p[0]),[c,d]=at(p[1]||p[0]),q={c1:a<c?a:c,r1:b<d?b:d,c2:a<c?c:a,r2:b<d?d:b};for(let r=q.r1;r<=q.r2;r++)for(let c=q.c1;c<=q.c2;c++)DD.add(r*32+c);return['g',q,!p[1]];}
if(t[4]){let w=t[4].toUpperCase(),g=[];if(!op('('))return['l',({TRUE:true,FALSE:false})[w]??w];for(i++;!op(')');op(',')&&i++)g.push(cmp());i++;return['f',w,g];}
let e=cmp();return i++,e;},un=()=>(op('-')||op('+')?['n',ts[i++][5],un()]:prim()),pct=()=>{let a=un();for(;op('%');i++)a=['p',a];return a;};
const cmp=bin(bin(bin(bin(bin(pct,'^'),'*/'),'+-'),'&'),'=<><=>=');return cmp();}
const civil=s=>{let d=new Date(s*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()];};
function workbook(text){
  const M={},O=[];
  for(const l of text.split(C(10))){
    let t=l.indexOf(C(9));if(t<0)continue;
    let rf=l.slice(0,t),s=l.slice(t+1),[c,r]=at(rf),x={};
    if(s[0]==='=')x.ast=parse(s.slice(1)),x.d=DD,O.push(rf);
    else x.v=s[0]==="'"?s.slice(1):({TRUE:true,FALSE:false})[s]??(/^-?\d+(\.\d+)?$/.test(s)?+s:s);
    M[r*32+c]=x;
  }
  const S=v=>v===null?'':v===true?'TRUE':v===false?'FALSE':typeof v==='number'?''+ +v.toPrecision(15):v;
  const N=v=>{if(typeof v==='number')return v;if(v===true)return 1;if(!v)return 0;if(isE(v))return v;let m=/^\s*([+-]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?)\s*(%?)\s*$/.exec(v);if(!m)return'#VALUE!';let n=+m[1];return m[4]?n/100:n;};
  const B=v=>typeof v==='boolean'?v:isE(v)?v:typeof v==='number'?v!==0:!v&&v!==0?false:(u=>u==='TRUE'?true:u==='FALSE'?false:'#VALUE!')(v.toUpperCase?.()??0);
  const Z=v=>{let n=N(ev(v));return isE(n)?n:n|0;},rect=n=>n?.[0]==='g'?n[1]:null;
  const all=q=>{let o=[];for(let r=q.r1;r<=q.r2;r++)for(let c=q.c1;c<=q.c2;c++)o.push(G(c,r));return o;};
  const G=(c,r)=>{let x=M[r*32+c];if(!x)return null;if('v' in x)return x.v;return'c' in x?x.c:x.c=ev(x.ast)??0;};
  function C$(s,t,v=new Set()){if(s===t&&v.size)return true;if(v.has(s))return false;v.add(s);let x=M[s]?.d;if(x)for(let p of x)if(C$(p,t,v))return true;return false;}
  for(let k in M){let x=M[k];if(x.ast&&C$(+k,+k))x.v='#CIRC!';}
  const comp=(a,b)=>{if(isE(a))return a;if(isE(b))return b;let ta=typeof a,tb=typeof b;if(a===''||a===null)a=tb==='number'?0:tb==='boolean'?false:'',ta=typeof a;if(b===''||b===null)b=ta==='number'?0:ta==='boolean'?false:'',tb=typeof b;let rk=x=>x==='number'?0:x==='string'?1:2,ra=rk(ta),rb=rk(tb);if(ra!==rb)return ra-rb;if(ta==='string')a=a.toLowerCase(),b=b.toLowerCase();return a<b?-1:a>b?1:0;};
  const collect=(a,fn,loose)=>{for(let g of a){let q=rect(g);if(q){for(let v of all(q)){if(isE(v)){if(loose)continue;return v;}if(typeof v==='number')fn(v);}}else{let n=N(ev(g));if(isE(n)){if(loose)continue;return n;}fn(n);}}};
  const dateFn=idx=>a=>{if(L(a,1,1))return'#VALUE!';let n=N(ev(a[0]));if(isE(n))return n;let s=Math.floor(n);return s<61||s>2958465?'#NUM!':civil(s-25569)[idx];};
  const strFn=sl=>a=>{if(L(a,1,2))return'#VALUE!';let t=S(ev(a[0]));if(isE(t))return t;let n=a[1]?Z(a[1]):1;return isE(n)?n:n<0?'#VALUE!':sl(t,n);};
  const srch=(l,v,tp)=>{let k=-1;for(let[j,x]of l.entries()){if(x===null||isE(x)||x==='')continue;let cr=comp(x,v);if(tp&&cr*tp>0)break;if(tp?cr*tp<=0:cr===0)k=j;}return k;};
  const L=(a,n,m)=>a.length<n||a.length>m;
  const F={SUM(a){let s=0,e=collect(a,v=>s+=v);return e||(isFinite(s)?s:'#NUM!');},AVERAGE(a){let s=0,c=0,e=collect(a,v=>(s+=v,c++));return e||(c===0?'#DIV/0!':isFinite(s/=c)?s:'#NUM!');},MIN(a){let m=null,e=collect(a,v=>m=m===null||v<m?v:m);return e||(m===null?0:m);},MAX(a){let m=null,e=collect(a,v=>m=m===null||v>m?v:m);return e||(m===null?0:m);},COUNT(a){let c=0;collect(a,()=>c++,1);return c;},IF(a){if(L(a,2,3))return'#VALUE!';let c=ev(a[0]);if(isE(c))return c;let b=B(c);if(isE(b))return b;return b?ev(a[1]):a[2]?ev(a[2]):false;},
    VLOOKUP(a){if(L(a,3,4))return'#VALUE!';let v=ev(a[0]);if(isE(v))return v;if(v==='')return'#N/A';let q=rect(a[1]);if(!q)return'#VALUE!';let col=Z(a[2]);if(isE(col))return col;let app=a[3]?B(ev(a[3])):true;if(isE(app))return app;if(col<1)return'#VALUE!';if(col>q.c2-q.c1+1)return'#REF!';let k=srch(all({...q,c2:q.c1}),v,app?1:0);return k<0?'#N/A':G(q.c1+col-1,q.r1+k);},
    INDEX(a){if(L(a,2,3))return'#VALUE!';let q=rect(a[0]);if(!q)return'#VALUE!';let r=a[1],c=a[2];if(a.length===2){c=['l',1];if(q.r2===q.r1&&q.c2>q.c1){r=['l',1];c=a[1];}}r=Z(r);if(isE(r))return r;c=Z(c);if(isE(c))return c;return r<1||c<1?'#VALUE!':r>q.r2-q.r1+1||c>q.c2-q.c1+1?'#REF!':G(q.c1+c-1,q.r1+r-1);},
    MATCH(a){if(L(a,2,3))return'#VALUE!';let v=ev(a[0]);if(isE(v))return v;if(v==='')return'#N/A';let q=rect(a[1]);if(!q)return'#VALUE!';if(q.r2>q.r1&&q.c2>q.c1)return'#N/A';let ty=a[2]?N(ev(a[2])):1;if(isE(ty))return ty;let type=Math.sign(ty);let k=srch(all(q),v,type);return k<0?'#N/A':k+1;},
    CONCAT(a){let s='';for(let g of a){let q=rect(g);if(q){for(let v of all(q)){if(isE(v))return v;s+=S(v);}}else{let v=ev(g);if(isE(v))return v;s+=S(v);}}return s;},
    LEFT:strFn((t,n)=>t.slice(0,n)),RIGHT:strFn((t,n)=>n===0?'':t.slice(-n)),
    LEN(a){if(L(a,1,1))return'#VALUE!';let t=S(ev(a[0]));return isE(t)?t:t.length;},
    DATE(a){if(L(a,3,3))return'#VALUE!';let[y,m,d]=a.map(Z);if(isE(y)||isE(m)||isE(d))return isE(y)?y:isE(m)?m:d;if(y<1900||y>9999)return'#NUM!';let t=y*12+m-1,yy=Math.floor(t/12),s=Date.UTC(yy,t-yy*12,1)/864e5+25569+d-1;return s<61||s>2958465?'#NUM!':s;},
    YEAR:dateFn(0),MONTH:dateFn(1),DAY:dateFn(2)
  };
  function ev(n){
    const[k,a,b,c]=n;
    if(k==='l')return a;if(k==='g')return b?G(a.c1,a.r1):'#VALUE!';
    if(k==='n'){let v=ev(b);if(isE(v))return v;let m=N(v);return isE(m)?m:a==='+'?m:-m;}
    if(k==='p'){let v=ev(a);if(isE(v))return v;let m=N(v);return isE(m)?m:m/100;}
    if(k==='f')return F[a]?F[a](b):'#NAME?';
    if(k==='b'){
      let lv=ev(b);if(isE(lv))return lv;
      if(a==='&'){let rv=ev(c);if(isE(rv))return rv;return S(lv)+S(rv);}
      if('=<><=>='.includes(a)){let rv=ev(c);if(isE(rv))return rv;let cr=comp(lv,rv);if(isE(cr))return cr;return a==='='?cr===0:a==='<>'?cr!==0:a==='<'?cr<0:a==='>'?cr>0:a==='<='?cr<=0:cr>=0;}
      let ln=N(lv);if(isE(ln))return ln;let rn=N(ev(c));if(isE(rn))return rn;
      if(a==='/'&&rn===0)return'#DIV/0!';if(a==='^'&&ln===0)return rn===0?'#NUM!':rn<0?'#DIV/0!':0;
      let r=a==='+'?ln+rn:a==='-'?ln-rn:a==='*'?ln*rn:a==='/'?ln/rn:ln**rn;return isFinite(r)?r:'#NUM!';
    }
    return 0;
  }
  const fmt=v=>v===null?'0':isE(v)?v:typeof v==='string'?JSON.stringify(v):typeof v==='boolean'?(v?'TRUE':'FALSE'):isFinite(v)?''+v:'0';
  return O.map(rf=>rf+C(9)+fmt(G(at(rf)[0],at(rf)[1]))+C(10)).join('');
}
for(const id of F.readdirSync(I)){F.mkdirSync(O+'/'+id,{recursive:true});F.writeFileSync(O+'/'+id+'/values.txt',workbook(F.readFileSync(I+'/'+id+'/workbook.txt','utf8')));}
