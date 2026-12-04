"use strict";
// Extensión V61 para el editor original del CMS de TecnologíaInsti V60.
// Conserva textarea, Markdown, sesión GitHub y rutina de guardado de V60.
(() => {
  const $ = id => document.getElementById(id);
  const area=$('postContent'),tools=$('tiRichTools'),preview=$('postContentPreview');
  if(!area||!tools||!preview)return;
  const selection=()=>({start:area.selectionStart,end:area.selectionEnd,value:area.value});
  let undo=[],redo=[],lastValue=area.value,typingAt=0,applying=false;
  const update=()=>{
    area.dispatchEvent(new Event('input',{bubbles:true}));
    const words=window.TI_POST_FORMAT.plain(area.value).match(/\S+/g)||[];
    $('tiWordCount').textContent=words.length+' palabras · '+area.value.length+' caracteres';
  };
  const focusRange=(start,end)=>{area.focus();area.setSelectionRange(start,end);};
  const checkpoint=()=>{if(undo.at(-1)!==area.value){undo.push(area.value);if(undo.length>80)undo.shift();}redo=[];};
  function replace(start,end,value,selectFrom,selectTo){
    checkpoint();applying=true;
    area.setRangeText(value,start,end,'select');lastValue=area.value;
    focusRange(start+(selectFrom??0),start+(selectTo??value.length));
    lastValue=area.value;update();applying=false;
  }
  function wrap(open,close,placeholder){
    const {start,end,value}=selection(),chosen=value.slice(start,end)||placeholder;
    if(chosen.includes('\n')) {
      // Cada párrafo recibe su propio formato: el renderizador nunca necesita HTML libre.
      const formatted=chosen.split('\n').map(line=>line?open+line+close:line).join('\n');
      replace(start,end,formatted,0,formatted.length);
    } else replace(start,end,open+chosen+close,open.length,open.length+chosen.length);
  }
  const validColor=s=>/^#[0-9A-Fa-f]{6}$/.test(s);
  function inlineStyle(kind,value){
    const tags={color:{ok:validColor},mark:{ok:validColor},size:{ok:v=>['12','14','16','18','20','22','24','28','32','36'].includes(v)},font:{ok:v=>['Arial','Verdana','Georgia','Trebuchet MS','Times New Roman','Courier New','Sistema'].includes(v)}};
    if(!tags[kind]?.ok(value))return;
    wrap(`[${kind}=${value}]`,`[/${kind}]`,'texto seleccionado');
  }
  const styleSets={align:new Set(['left','center','right','justify']),line:new Set(['1','1.15','1.25','1.5','1.75','2','2.25','2.5']),before:new Set(['0','4','8','12','16','20','24','32']),after:new Set(['0','4','8','12','16','20','24','32']),indent:new Set(['0','12','24','36','48'])};
  function paragraphs(key,value){
    if(!styleSets[key]?.has(value))return;
    const {start,end,value:source}=selection();
    const first=source.lastIndexOf('\n',Math.max(0,start-1))+1;
    let last=end;
    if(last>first&&source[last-1]==='\n')last--;
    const next=source.indexOf('\n',last);last=next<0?source.length:next;
    const changed=source.slice(first,last).split('\n').map(line=>{
      if(!line.trim())return line;
      const marker=line.match(/^\[p\s+([^\]\n]+)\]\s*/);
      const body=marker?line.slice(marker[0].length):line;
      const attrs={};
      if(marker)for(const part of marker[1].split(';')){
        const pieces=part.split('=');if(pieces.length!==2)continue;
        const k=pieces[0].trim(),v=pieces[1].trim();if(styleSets[k]?.has(v))attrs[k]=v;
      }
      attrs[key]=value;
      return '[p '+Object.entries(attrs).map(([k,v])=>k+'='+v).join(';')+'] '+body;
    }).join('\n');
    replace(first,last,changed,0,changed.length);
  }
  function insertBlock(text){
    const {start,end,value}=selection();
    const lead=start>0&&value[start-1]!=='\n'?'\n\n':'';
    const tail=end<value.length&&value[end]!=='\n'?'\n\n':'';
    replace(start,end,lead+text+tail,lead.length,lead.length+text.length);
  }
  function insertTable(){
    const cols=Number(prompt('¿Cuántas columnas? (2 a 8)','3'));
    if(!Number.isInteger(cols)||cols<2||cols>8)return;
    const rows=Number(prompt('¿Cuántas filas de datos? (1 a 15)','3'));
    if(!Number.isInteger(rows)||rows<1||rows>15)return;
    const line=cells=>'| '+cells.join(' | ')+' |';
    const text=[line(Array.from({length:cols},(_,i)=>'Columna '+(i+1))),line(Array(cols).fill('---')),
      ...Array.from({length:rows},()=>line(Array(cols).fill('Dato'))) ].join('\n');
    insertBlock(text);
  }
  function insertImage(){
    const url=prompt('Dirección de la imagen (https://… o assets/posts/archivo.webp):','assets/posts/');
    if(!url)return;
    const s=url.trim();
    const absolute=/^https?:\/\/[^\s<>"']+$/i.test(s);
    const local=/^(?:\.\/)?assets\/[\w./-]+\.(?:png|jpe?g|gif|webp|svg)$/i.test(s)&&!s.includes('..');
    if(!absolute&&!local){alert('Introduce una imagen HTTP(S) o una ruta de assets válida.');return;}
    const alt=prompt('Texto alternativo (describe la imagen):','Imagen de la actividad');
    if(alt===null)return;
    insertBlock(`![${alt.replace(/[\]\n]/g,'').slice(0,120)}](${s})`);
  }
  function notice(type){
    const labels={nota:'Información importante',aviso:'Atención',consejo:'Consejo para el aula',actividad:'Actividad práctica',reto:'Reto PRO'};
    const {start,end,value}=selection();
    const chosen=value.slice(start,end).trim()||labels[type];
    insertBlock(':::'+type+'\n'+chosen+'\n:::');
  }
  function insertTemplate(template){
    if(template==='actividad')insertBlock('## Actividad práctica\n\n**Objetivo:**\n\n**Materiales:**\n- Material 1\n- Material 2\n\n**Procedimiento:**\n1. Primer paso\n2. Segundo paso\n\n:::reto\n**Reto PRO:** Explica cómo mejorarías el proyecto.\n:::');
    if(template==='publicacion')insertBlock('## ¿Qué vamos a aprender?\n\nDescribe brevemente el recurso.\n\n## Material necesario\n- Material 1\n- Material 2\n\n## Desarrollo de la actividad\n1. Paso 1\n2. Paso 2\n\n:::consejo\nConsejo docente para adaptar la actividad al aula.\n:::');
    if(template==='retos')insertBlock('## Retos por niveles\n\n:::actividad\n**Bronce:** Comienza con el primer objetivo.\n:::\n\n:::actividad\n**Plata:** Mejora o amplía la solución.\n:::\n\n:::reto\n**PRO:** Diseña y justifica una solución propia.\n:::');
  }
  function clean(){
    const {start,end,value}=selection();if(start===end)return;
    const raw=value.slice(start,end);
    const cleaned=raw.replace(/\[p\s+[^\]\n]+\]\s*/g,'')
      .replace(/\[(?:color|mark|font|size)=[^\]\n]+\]/g,'')
      .replace(/\[\/(?:color|mark|size|font|sup|sub)\]|\[(?:sup|sub)\]/g,'')
      .replace(/\*\*\*|\*\*|\*|\+\+|~~/g,'');
    replace(start,end,cleaned,0,cleaned.length);
  }
  function findReplace(){
    const what=prompt('Texto que quieres buscar:');if(!what)return;
    const substitute=prompt('Sustituir por:');if(substitute===null)return;
    const count=area.value.split(what).length-1;
    if(!count){alert('No se han encontrado coincidencias.');return;}
    if(!confirm(`Se sustituirán ${count} coincidencias. ¿Continuar?`))return;
    replace(0,area.value.length,area.value.split(what).join(substitute),0,0);
  }
  function history(mode){
    const source=mode==='undo'?undo:redo,target=mode==='undo'?redo:undo;
    if(!source.length)return;
    target.push(area.value);const v=source.pop();applying=true;
    area.value=v;lastValue=v;area.focus();update();applying=false;
  }
  tools.addEventListener('click',event=>{
    const b=event.target.closest('button[data-ti-action]');if(!b)return;
    const action=b.dataset.tiAction;
    if(action==='color')inlineStyle('color',$('tiFontColor').value);
    else if(action==='mark')inlineStyle('mark',$('tiMarkColor').value);
    else if(action==='undo'||action==='redo')history(action);
    else if(action==='sup'||action==='sub')wrap('['+action+']','[/'+action+']','texto');
    else if(action==='table')insertTable();
    else if(action==='image')insertImage();
    else if(action==='clean')clean();
    else if(action==='find')findReplace();
    else if(action==='mobile'){
      preview.classList.toggle('ti-preview-mobile');
      b.setAttribute('aria-pressed',String(preview.classList.contains('ti-preview-mobile')));
    }
    else if(action==='template')insertTemplate($('tiTemplate').value);
    else if(action==='notice')notice($('tiNoticeType').value);
  });
  tools.addEventListener('change',event=>{
    const t=event.target;if(!(t instanceof HTMLSelectElement))return;
    if(t.dataset.tiInline)inlineStyle(t.dataset.tiInline,t.value);
    if(t.dataset.tiParagraph)paragraphs(t.dataset.tiParagraph,t.value);
  });
  area.addEventListener('focus',()=>{
    if(lastValue!==area.value){undo=[];redo=[];lastValue=area.value;typingAt=0;update();}
  });
  area.addEventListener('input',()=>{
    if(!applying){const t=Date.now();if(t-typingAt>900){undo.push(lastValue);if(undo.length>80)undo.shift();redo=[];}typingAt=t;lastValue=area.value;}
    $('tiWordCount').textContent=(window.TI_POST_FORMAT.plain(area.value).match(/\S+/g)||[]).length+' palabras · '+area.value.length+' caracteres';
  });
  update();
})();
