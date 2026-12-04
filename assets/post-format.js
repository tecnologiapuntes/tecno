"use strict";
// TecnologíaInsti V61: Markdown básico V60 + extensiones visuales seguras.
// Los textos de publicaciones antiguas conservan su formato sin migraciones.
(() => {
  const escape = value => String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const colors = /^#[0-9a-f]{6}$/i;
  const faceMap = {
    'Arial':'Arial,Helvetica,sans-serif',
    'Verdana':'Verdana,Geneva,sans-serif',
    'Georgia':'Georgia,serif',
    'Trebuchet MS':'"Trebuchet MS",Arial,sans-serif',
    'Times New Roman':'"Times New Roman",Times,serif',
    'Courier New':'"Courier New",monospace',
    'Sistema':'system-ui,-apple-system,"Segoe UI",sans-serif'
  };
  const sizes=new Set(['12','14','16','18','20','22','24','28','32','36']);
  const allowedAlign=new Set(['left','center','right','justify']);
  const allowedLine=new Set(['1','1.15','1.25','1.5','1.75','2','2.25','2.5']);
  const allowedSpace=new Set(['0','4','8','12','16','20','24','32']);
  const allowedIndent=new Set(['0','12','24','36','48']);
  const safeUrl = raw => {try{const u=new URL(String(raw));return /^https?:$/.test(u.protocol)?u.href:null}catch{return null}};
  const imagePath = raw => {
    const s=String(raw||'').trim();
    if (/^(?:assets\/|\.\/assets\/)[a-zA-Z0-9\-._/]+\.(?:png|jpe?g|gif|webp|svg)$/i.test(s) && !s.includes('..')) return s;
    return safeUrl(s);
  };
  function inline(source){
    const links=[];
    let s=String(source??'').replace(/!\[([^\]\n]{0,150})\]\(([^\s<>()"']{1,2000})\)/g,(all,alt,uri)=>{
      const src=imagePath(uri);if(!src)return all;
      links.push('<img class="ti-inline-img" src="'+escape(src)+'" alt="'+escape(alt)+'" loading="lazy" referrerpolicy="no-referrer" />');
      return '\u0002'+(links.length-1)+'\u0003';
    }).replace(/\[([^\]\n]{1,160})\]\((https?:\/\/[^\s<>()"']{1,2000})\)/g,(all,label,url)=>{
      const href=safeUrl(url);if(!href)return all;
      links.push('<a href="'+escape(href)+'" target="_blank" rel="noopener noreferrer">'+escape(label)+'</a>');
      return '\u0002'+(links.length-1)+'\u0003';
    });
    s=escape(s);
    s=s.replace(/\*\*\*([^\n*]+?)\*\*\*/g,'<strong><em>$1</em></strong>')
      .replace(/\*\*([^\n*]+?)\*\*/g,'<strong>$1</strong>')
      .replace(/(?<!\*)\*([^\n*]+?)\*(?!\*)/g,'<em>$1</em>')
      .replace(/\+\+([^\n+]+?)\+\+/g,'<u>$1</u>')
      .replace(/~~([^\n~]+?)~~/g,'<del>$1</del>');
    // Extensiones limitadas a una sola línea, con valores previamente validados.
    for (let pass=0;pass<4;pass++) {
      s=s.replace(/\[color=(#[a-fA-F0-9]{6})\]([^\n]*?)\[\/color\]/g,(_,v,inner)=>'<span style="color:'+v+'">'+inner+'</span>')
        .replace(/\[mark=(#[a-fA-F0-9]{6})\]([^\n]*?)\[\/mark\]/g,(_,v,inner)=>'<mark style="background-color:'+v+'">'+inner+'</mark>')
        .replace(/\[size=(\d{1,2})\]([^\n]*?)\[\/size\]/g,(all,v,inner)=>sizes.has(v)?'<span style="font-size:'+v+'px">'+inner+'</span>':all)
        .replace(/\[font=([^\]\n]{1,32})\]([^\n]*?)\[\/font\]/g,(all,v,inner)=>faceMap[v]?'<span style="font-family:'+faceMap[v]+'">'+inner+'</span>':all)
        .replace(/\[sup\]([^\n]*?)\[\/sup\]/g,'<sup>$1</sup>')
        .replace(/\[sub\]([^\n]*?)\[\/sub\]/g,'<sub>$1</sub>');
    }
    return s.replace(/\u0002(\d+)\u0003/g,(_,idx)=>links[Number(idx)]||'');
  }
  function paragraphStyle(raw){
    const match=String(raw).match(/^\[p\s+([^\]\n]{1,150})\]\s*(.*)$/);
    if(!match)return {line:String(raw),style:''};
    const style=[];
    for(const entry of match[1].split(';')){
      const kv=entry.trim().split('=');if(kv.length!==2)continue;
      const [k,v]=kv.map(x=>x.trim());
      if(k==='align'&&allowedAlign.has(v))style.push('text-align:'+v);
      if(k==='line'&&allowedLine.has(v))style.push('line-height:'+v);
      if(k==='before'&&allowedSpace.has(v))style.push('margin-top:'+v+'px');
      if(k==='after'&&allowedSpace.has(v))style.push('margin-bottom:'+v+'px');
      if(k==='indent'&&allowedIndent.has(v))style.push('text-indent:'+v+'px');
    }
    return {line:match[2],style:style.length?' style="'+style.join(';')+'"':''};
  }
  function tableCells(raw){return String(raw).slice(1,-1).split('|').slice(0,12).map(x=>x.trim());}
  function isTableRow(s){return /^\|[^\n]+\|$/.test(s) && s.split('|').length>=4;}
  function isSeparator(s){return /^\|(?:\s*:?-{3,}:?\s*\|)+$/.test(s);}
  function format(value){
    const source=String(value??'').replace(/\r\n?/g,'\n').trim();
    if(!source)return '';
    const lines=source.split('\n');
    let out='',list=null,notice=null;
    const closeList=()=>{if(list){out+='</'+list+'>';list=null;}};
    const closeNotice=()=>{if(notice){out+='</aside>';notice=null;}};
    for(let i=0;i<lines.length;i++){
      const raw=lines[i].trim();
      if(!raw){closeList();continue;}
      if(raw===':::'){closeList();closeNotice();continue;}
      const note=raw.match(/^:::(nota|aviso|consejo|actividad|reto)$/i);
      if(note){closeList();closeNotice();notice=note[1].toLowerCase();out+='<aside class="ti-callout ti-callout-'+notice+'">';continue;}
      if(isTableRow(raw)&&i+1<lines.length&&isSeparator(lines[i+1].trim())){
        closeList();const head=tableCells(raw);i+=2;
        let tbl='<div class="ti-table-wrap"><table class="ti-rich-table"><thead><tr>'+head.map(c=>'<th>'+inline(c)+'</th>').join('')+'</tr></thead><tbody>',count=0;
        while(i<lines.length && isTableRow(lines[i].trim()) && count++<100){
          const cells=tableCells(lines[i].trim());tbl+='<tr>'+head.map((_,j)=>'<td>'+inline(cells[j]||'')+'</td>').join('')+'</tr>';i++;
        }
        i--;out+=tbl+'</tbody></table></div>';continue;
      }
      const parsed=paragraphStyle(raw),line=parsed.line.trim(),style=parsed.style;
      const bullet=line.match(/^(?:•|[-*])\s+(.+)$/);
      const numbered=line.match(/^\d{1,3}[.)]\s+(.+)$/);
      if(bullet||numbered){
        const kind=bullet?'ul':'ol';if(list!==kind){closeList();out+='<'+kind+'>';list=kind;}
        out+='<li'+style+'>'+inline(bullet?bullet[1]:numbered[1])+'</li>';continue;
      }
      closeList();
      const heading=line.match(/^(#{2,3})\s+(.+)$/);
      if(heading){const lvl=heading[1].length;out+='<h'+lvl+style+'>'+inline(heading[2])+'</h'+lvl+'>';continue;}
      const legacyTitle=line.length<=85 && /^[A-ZÁÉÍÓÚÜÑ0-9\s·:—–\-«»¿?¡!(),.]+$/.test(line) && /[A-ZÁÉÍÓÚÜÑ]/.test(line);
      out+=legacyTitle?'<h3'+style+'>'+inline(line)+'</h3>':'<p'+style+'>'+inline(line)+'</p>';
    }
    closeList();closeNotice();return out;
  }
  function plain(value){
    return String(value??'')
      .replace(/\[p\s+[^\]\n]+\]\s*/g,'')
      .replace(/\[(?:color|mark|size|font)=[^\]\n]+\]/g,'')
      .replace(/\[\/(?:color|mark|size|font|sub|sup)\]|\[(?:sub|sup)\]/g,'')
      .replace(/^:::(?:nota|aviso|consejo|actividad|reto)?$/gim,'')
      .replace(/!\[([^\]\n]*)\]\([^\n)]+\)/g,'$1')
      .replace(/\[([^\]\n]+)\]\(https?:\/\/[^\s)]+\)/g,'$1')
      .replace(/^\s*#{2,3}\s+/gm,'').replace(/(\*\*\*|\*\*|\*|\+\+|~~)/g,'')
      .replace(/\|(?:\s*:?-{3,}:?\s*\|)+/g,'').replace(/\s+/g,' ').trim();
  }
  window.TI_POST_FORMAT=Object.freeze({format,plain});
})();
