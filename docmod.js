/* ===== Modelos de documento (timbre da empresa + banco de dados) =====
   Cada modelo é salvo na tabela conta_salario com cpf = "_docmodelo:<id>" (mesmo padrão das logos).
   Depende de docmod_img.js (imagens do modelo pronto Escala 5x2). */
let DOCMOD={};            // id -> modelo salvo
let DOCSEL=null;          // modelo em edição
let DOCINIT=false,DOCTM=null,DOCURL=null;

const DOC_VARS=[
  ['nome','Nome do funcionário'],['cpf','CPF'],['cargo','Cargo'],['admissao','Admissão'],
  ['empresa','Empresa (razão social)'],['cnpj','CNPJ'],['endereco','Endereço da empresa'],
  ['cidade','Cidade'],['data','Data (dd/mm/aaaa)'],['dataextenso','Data por extenso']
];
const DOC_FMT=[
  ['Seção','# '],['Subtítulo colorido','## '],['Item de lista','- '],['Caixa destaque','> '],
  ['Caixa cinza','>> '],['Itálico','~ '],['Linha','---'],['Negrito','**']
];
function docRef(o){
  if(o&&o.ref){
    const R={OPCAO_CONS:typeof DOC_IMG_OPCAO_CONS!=='undefined'?DOC_IMG_OPCAO_CONS:null,
             OPCAO_CONS_MARCA:typeof DOC_IMG_OPCAO_CONS_MARCA!=='undefined'?DOC_IMG_OPCAO_CONS_MARCA:null};
    return R[o.ref]||null;
  }
  return o||null;
}

/* ---------- modelos prontos ---------- */
const DOC_PRONTOS=[
  {nome:'Escala 5x2 (Opção Consultoria)',desc:'Informativo com faixa preta, caixas e marca d\'água',build:()=>docNovo({
    nome:'Escala 5x2 - Opção Consultoria',
    titulo:'ESCALA 5x2',subtitulo:'Tudo que você precisa saber!',linhaTit:true,
    corpo:[
'# O que é e como funciona?',
'A escala 5x2 é um modelo de jornada de trabalho em que o funcionário trabalha durante 5 dias e tem direito a 2 dias de descanso remunerado por semana.',
'> - 5 dias trabalhando;',
'> - 2 dias de folga;',
'> - As folgas podem ser consecutivas ou não;',
'> - Não precisam necessariamente ser sábado e domingo.',
'',
'# O que muda no Brasil?',
'Em outubro de 2026, foi promulgada a Emenda Constitucional nº 141/2026, que estabeleceu o fim da escala 6x1 como regra geral e instituiu dois dias de descanso semanal remunerado.',
'## Principais mudanças:',
'- Dois dias de descanso por semana;',
'- Redução da jornada semanal;',
'- Sem redução salarial.',
'',
'# Como será a implementação?',
'A mudança acontecerá em duas etapas:',
'>> **16 de dezembro de 2026**',
'>> - Jornada máxima de 42 horas semanais;',
'>> - Dois dias de descanso remunerado.',
'',
'>> **16 de dezembro de 2027**',
'>> - Jornada máxima de 40 horas semanais;',
'>> - Manutenção dos dois dias de descanso.',
'',
'**IMPORTANTE: a redução da jornada não poderá provocar redução do salário mensal.**',
'',
'# Vantagens e desafios',
'## Benefícios para os trabalhadores:',
'- Mais tempo com a família;',
'- Melhor qualidade de vida;',
'- Mais oportunidades de estudo e lazer;',
'- Maior tempo para descanso;',
'- Melhor equilíbrio entre vida pessoal e profissional.',
'## Desafios para as empresas:',
'- Reorganização das equipes;',
'- Prováveis aumentos nos custos;',
'- Necessidade de novas contratações em alguns setores;',
'- Adaptação dos horários de funcionamento.',
'~ A mudança exige planejamento tanto dos empregadores quanto dos trabalhadores.',
'',
'# O que é importante saber?',
'- O salário mensal não poderá ser reduzido por causa da mudança.',
'- Empresas poderão continuar funcionando aos finais de semana.',
'- As folgas não precisam acontecer obrigatoriamente no sábado e domingo.',
'- Existem disposições legais específicas para determinadas categorias profissionais.',
'- Além disso, nos termos do art. 386 da CLT, as mulheres que trabalham aos domingos devem contar com escala de revezamento quinzenal, de modo a assegurar que o repouso semanal remunerado coincida com o domingo, ao menos uma vez a cada quinze dias.',
'- A negociação coletiva poderá estabelecer regimes compensatórios excepcionais, respeitando os limites legais.',
'---',
'## Fontes',
'- Ministério do Trabalho e Emprego (MTE).',
'- Constituição Federal - Emenda Constitucional nº 141/2026.',
'- Decreto nº 13.173/2026.',
'- Portaria MTE nº 2.041/2026.',
'- Senado Federal - Senado Verifica.',
'- Art. 386 da CLT.',
'',
'**Ficou com alguma dúvida? Contate-nos!**'
    ].join('\n'),
    fonte:'helvetica',tam:10.5,tamTit:26,tamH:14,altTit:'left',alinha:'left',entre:1.38,recuo:0,margem:18,
    logo:'modelo',logoImg:{ref:'OPCAO_CONS'},logoW:46,faixa:true,marca:true,marcaImg:{ref:'OPCAO_CONS_MARCA'},
    barraRodOn:true,rodapeTxt:'Opção Consultoria e Contabilidade  |  Escala 5x2  |  Página {{pagina}}',
    assEmpregado:false,assEmpregadora:false,local:false
  })},
  {nome:'Declaração de ciência – férias',desc:'Texto simples com assinaturas',build:()=>docNovo({
    nome:'Declaração de ciência – alteração do período de férias',
    titulo:'DECLARAÇÃO DE CIÊNCIA - ALTERAÇÃO DO PERÍODO DE FÉRIAS',
    corpo:'Eu, **{{nome}}**, inscrita no CPF nº **{{cpf}}**, na qualidade de empregada da empresa **{{empresa}}**, inscrita no CNPJ nº **{{cnpj}}**, declaro que fui informada sobre o cancelamento do período de férias anteriormente programado, em razão de motivo de força maior comunicado pela empregadora.\n\nDeclaro estar ciente de que as férias permanecem devidas e serão reprogramadas para data futura, a ser definida e comunicada oportunamente pela empregadora, com concessão dentro do respectivo prazo legal.\n\nA presente declaração tem por finalidade registrar minha ciência quanto à alteração do agendamento, não representando renúncia ao direito às férias ou aos demais direitos assegurados pela legislação trabalhista.'
  })}
];

function docDefaults(){
  return {
    id:'m'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),
    nome:'Novo modelo',titulo:'',subtitulo:'',corpo:'',linhaTit:false,
    fonte:'helvetica',tam:11,tamTit:14,tamH:14,altTit:'center',alinha:'justify',entre:1.5,recuo:10,margem:18,
    corTexto:'#222222',corTitulo:'#111111',corSub:'#e4002b',corLinha:'#f0b90b',fundoA:'#fbf3d9',fundoB:'#f1f1f1',
    logo:'auto',logoImg:null,logoW:46,
    faixa:false,corFaixa:'#0b0b0b',barraA:'#e4002b',barraB:'#f0b90b',
    marca:false,marcaImg:null,barraRodOn:false,barraRod:'#f0b90b',
    rodapeTxt:'{{empresa}} • CNPJ {{cnpj}}',
    assEmpregado:true,assEmpregadora:true,local:true
  };
}
function docNovo(base){
  const b=Object.assign({},base||{});
  if(b.rodapeTxt===undefined&&b.rodape===false)b.rodapeTxt='';   // modelos antigos
  delete b.rodape;
  return Object.assign(docDefaults(),b);
}

/* ---------- banco ---------- */
async function sbCarregaModelos(){
  const {data,error}=await SB.from('conta_salario').select('cpf,dados').like('cpf','\\_docmodelo:%');
  if(error)throw error;
  DOCMOD={};
  (data||[]).forEach(r=>{if(r.dados&&r.dados.id)DOCMOD[r.dados.id]=docNovo(r.dados)});
  if(DOCINIT)docLista();
}
async function docSalvaBanco(m){
  if(!SYNC_KV){alert('O banco ainda não terminou de carregar. Aguarde alguns segundos e tente de novo.');return false}
  m.atualizado=new Date().toISOString();
  const {error}=await SB.from('conta_salario').upsert({cpf:'_docmodelo:'+m.id,dados:m,atualizado_em:m.atualizado});
  if(error){alert('Não consegui salvar o modelo no banco: '+error.message);return false}
  DOCMOD[m.id]=JSON.parse(JSON.stringify(m));return true;
}
async function docApagaBanco(id){
  const {error}=await SB.from('conta_salario').delete().eq('cpf','_docmodelo:'+id);
  if(error){alert('Não consegui excluir: '+error.message);return false}
  delete DOCMOD[id];return true;
}

/* ---------- dados do documento ---------- */
const DOCMES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
function docContexto(){
  const key=$('docEmp').value,e=key?empresaDe(key):{razao:'',cnpj:'',end:'',cidade:''};
  const fi=$('docFunc').value,r=fi===''?null:DATA[+fi];
  const h=new Date(),pad=n=>String(n).padStart(2,'0');
  const em=(v)=>v||'________________';
  return {e,r,tpl:e.tpl?fixTpl(e.tpl):null,vars:{
    nome:em(r&&r[0]),cpf:em(r&&r[3]),cargo:em(r&&r[4]),admissao:em(r&&r[5]),
    empresa:em(e.razao),cnpj:em(e.cnpj),endereco:em(e.end),cidade:em(e.cidade),
    data:pad(h.getDate())+'/'+pad(h.getMonth()+1)+'/'+h.getFullYear(),
    dataextenso:h.getDate()+' de '+DOCMES[h.getMonth()]+' de '+h.getFullYear()
  }};
}
function docSubst(t,v){return String(t||'').replace(/\{\{\s*(\w+)\s*\}\}/g,(a,k)=>k in v?v[k]:a)}
function docHex(h){h=String(h||'#000000').replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');return[parseInt(h.slice(0,2),16)||0,parseInt(h.slice(2,4),16)||0,parseInt(h.slice(4,6),16)||0]}

/* ---------- PDF ---------- */
/* Marcação do texto:  # Seção   ## Subtítulo colorido   - item   > caixa   >> caixa cinza
                       ~ itálico   ---  linha   **negrito**   linha em branco = espaço */
function docGeraPDF(m,ctx){
  const {jsPDF}=window.jspdf;
  const doc=new jsPDF({unit:'mm',format:'a4',compress:true});
  const PW=210,PH=297,L=+m.margem||18,R=L,TW=PW-L-R,e=ctx.e,v=ctx.vars;
  const fonte=m.fonte||'helvetica';
  const col={txt:docHex(m.corTexto),tit:docHex(m.corTitulo),sub:docHex(m.corSub),lin:docHex(m.corLinha),
    fa:docHex(m.fundoA),fb:docHex(m.fundoB),faixa:docHex(m.corFaixa),bA:docHex(m.barraA),bB:docHex(m.barraB),bR:docHex(m.barraRod)};
  const fmt=d=>d.startsWith('data:image/png')?'PNG':'JPEG';
  const addImg=(img,x,y,w)=>doc.addImage(img.d,fmt(img.d),x,y,w,w/img.ar);

  /* qual logo */
  let T=null,logoImg=null;
  if(m.logo==='modelo')logoImg=docRef(m.logoImg);
  else if(m.logo!=='none'&&m.logo!=='texto'){
    const k=m.logo==='auto'?ctx.tpl:m.logo;
    if(k&&LOGOS[k]){T=TPL[k]||{w:40,pos:'center'};logoImg=LOGOS[k]}
  }
  const modo=m.logo==='none'?'none':logoImg?'logo':(m.logo==='texto'||m.logo==='auto')?'texto':'none';
  const marca=m.marca?docRef(m.marcaImg):null;
  const barH=m.barraRodOn?3.2:0;
  const footH=T&&T.foot?T.foot.w/logoImg.ar+6:(T&&T.footText?12:0);
  const bottom=PH-barH-14-footH;
  let topY=0;

  function chrome(){
    if(marca){const w=150;addImg(marca,(PW-w)/2,(PH-w/marca.ar)/2+8,w)}
    let hb=8;
    doc.setLineWidth(.3);
    if(modo==='logo'){
      if(m.faixa){
        const lw=T?T.w:(+m.logoW||46),lhh=lw/logoImg.ar,bh=lhh+14;
        doc.setFillColor(...col.faixa);doc.rect(0,0,PW,bh,'F');
        doc.setFillColor(...col.bA);doc.rect(0,bh,PW/2,1.6,'F');
        doc.setFillColor(...col.bB);doc.rect(PW/2,bh,PW/2,1.6,'F');
        addImg(logoImg,(PW-lw)/2,7,lw);hb=bh+1.6;
      }else{
        const y0=8,lw=T?T.w:(+m.logoW||46),lhh=lw/logoImg.ar;
        const pos=T?T.pos:'center';
        addImg(logoImg,pos==='center'?(PW-lw)/2:L,y0,lw);
        let rh=0;
        if(T&&T.right){T.right.forEach((t,i)=>{doc.setFont('helvetica',i===0?'bold':'normal');doc.setFontSize(i===0?9:7.5);doc.setTextColor(i===0?89:128);doc.text(t,PW-R,y0+5+i*4,{align:'right'})});rh=T.right.length*4+4}
        hb=y0+Math.max(lhh,rh)+2;doc.setDrawColor(...col.lin);doc.line(L,hb,PW-R,hb);
      }
    }else if(modo==='texto'){
      if(m.faixa){
        doc.setFillColor(...col.faixa);doc.rect(0,0,PW,24,'F');
        doc.setFillColor(...col.bA);doc.rect(0,24,PW/2,1.6,'F');doc.setFillColor(...col.bB);doc.rect(PW/2,24,PW/2,1.6,'F');
        doc.setFont('helvetica','bold');doc.setFontSize(13);doc.setTextColor(255);doc.text(e.razao||'',PW/2,12,{align:'center',maxWidth:TW});
        doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.setTextColor(215);doc.text(('CNPJ '+(e.cnpj||'')+(e.end?' · '+e.end:'')).trim(),PW/2,18,{align:'center',maxWidth:TW});
        hb=25.6;
      }else{
        doc.setFont('helvetica','bold');doc.setFontSize(12);doc.setTextColor(40);doc.text(e.razao||'',PW/2,16,{align:'center',maxWidth:TW});
        doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.setTextColor(110);doc.text(('CNPJ '+(e.cnpj||'')+(e.end?' · '+e.end:'')).trim(),PW/2,22,{align:'center',maxWidth:TW});
        hb=27;doc.setDrawColor(...col.lin);doc.line(L,hb,PW-R,hb);
      }
    }
    if(T&&T.foot)addImg(logoImg,(PW-T.foot.w)/2,PH-8-T.foot.w/logoImg.ar,T.foot.w);
    if(T&&T.footText){doc.setDrawColor(190);doc.setLineWidth(.2);doc.line(L,PH-17,PW-R,PH-17);doc.setFont('helvetica','normal');doc.setFontSize(7);doc.setTextColor(128);doc.text((e.razao||'')+' | CNPJ N° '+(e.cnpj||'')+' | '+(e.end||''),PW/2,PH-13,{align:'center',maxWidth:TW})}
    if(m.barraRodOn){doc.setFillColor(...col.bR);doc.rect(0,PH-barH,PW,barH,'F')}
    doc.setTextColor(0);doc.setDrawColor(0);doc.setLineWidth(.2);
    topY=hb+(m.faixa?12:10);
    return topY;
  }
  let y=chrome();
  const novaPag=()=>{doc.addPage();y=chrome()};

  const tam=+m.tam||11,entre=+m.entre||1.5,MM=0.3528;

  /* quebra de linhas com negrito inline */
  function wrap(text,size,base,width,indent){
    const words=[];
    String(text).split('**').forEach((seg,i)=>seg.split(/\s+/).filter(Boolean).forEach(w=>words.push({t:w,st:i%2?(base==='italic'?'bolditalic':'bold'):base})));
    doc.setFontSize(size);doc.setFont(fonte,'normal');const sw=doc.getTextWidth(' ');
    words.forEach(w=>{doc.setFont(fonte,w.st);w.w=doc.getTextWidth(w.t)});
    const lines=[];let cur=[],cw=0,first=true;
    words.forEach(w=>{
      const add=cur.length?sw+w.w:w.w,av=width-(first?indent:0);
      if(cur.length&&cw+add>av){lines.push({ws:cur,first,w:cw});cur=[w];cw=w.w;first=false}
      else{cur.push(w);cw+=add}
    });
    if(cur.length)lines.push({ws:cur,first,w:cw,last:true});
    if(!lines.length)lines.push({ws:[],first:true,w:0,last:true});
    return {lines,sw};
  }
  /* parágrafo -> linhas desenháveis */
  function paraRows(text,o){
    const size=o.size||tam,lhh=size*MM*(o.lhf||entre),ind=o.indent||0;
    const {lines,sw}=wrap(text,size,o.base||'normal',o.width,ind);
    return lines.map((ln,idx)=>({h:lhh+(ln.last?(o.gapAfter||0):0),keep:o.keep,draw(yt){
      const yb=yt+lhh/2+size*MM*0.32,i0=ln.first?ind:0,w0=o.width-i0;
      let x=o.x+i0,gap=sw;
      if(o.align==='justify'&&!ln.last&&ln.ws.length>1)gap=(w0-(ln.w-(ln.ws.length-1)*sw))/(ln.ws.length-1);
      else if(o.align==='center')x=o.x+(o.width-ln.w)/2;
      else if(o.align==='right')x=o.x+o.width-ln.w;
      if(o.lead&&idx===0){doc.setFont(fonte,'normal');doc.setFontSize(size);doc.setTextColor(...(o.leadColor||o.color));doc.text(o.lead,o.x+o.leadX,yb)}
      doc.setTextColor(...o.color);
      ln.ws.forEach(w=>{doc.setFont(fonte,w.st);doc.setFontSize(size);doc.text(w.t,x,yb);x+=w.w+gap});
    }}));
  }
  /* texto marcado -> linhas */
  function parse(lines,x,width,align){
    const rows=[];
    lines.forEach(raw=>{
      const t=raw.trim();
      if(!t){rows.push({h:tam*MM*entre*.5});return}
      if(t==='---'){rows.push({h:5,draw(yt){doc.setDrawColor(...col.lin);doc.setLineWidth(.45);doc.line(x,yt+2.5,x+width,yt+2.5)}});return}
      if(t.startsWith('## ')){rows.push({h:2,keep:true});paraRows(t.slice(3),{size:tam,base:'bold',color:col.sub,x,width,align:'left',gapAfter:.8,keep:true}).forEach(r=>rows.push(r));return}
      if(t.startsWith('# ')){rows.push({h:3.5,keep:true});paraRows(t.slice(2),{size:+m.tamH||14,base:'bold',color:col.tit,x,width,align:'left',gapAfter:1.6,lhf:1.25,keep:true}).forEach(r=>rows.push(r));return}
      if(/^[-•]\s+/.test(t)){paraRows(t.replace(/^[-•]\s+/,''),{size:tam,color:col.txt,x:x+5.5,width:width-5.5,align:'left',lead:'•',leadX:-3.7,gapAfter:.7,lhf:entre*.93}).forEach(r=>rows.push(r));return}
      if(t.startsWith('~ ')){paraRows(t.slice(2),{size:tam,base:'italic',color:[85,85,85],x,width,align:'left',gapAfter:tam*MM*entre*.4}).forEach(r=>rows.push(r));return}
      paraRows(t,{size:tam,color:col.txt,x,width,align:align||m.alinha,indent:align?0:(+m.recuo||0),gapAfter:tam*MM*entre*.4}).forEach(r=>rows.push(r));
    });
    return rows;
  }
  /* distribui as linhas pelas páginas (com caixa colorida opcional) */
  function flow(rows,box){
    const pad=box?2.6:0;let i=0;
    while(i<rows.length){
      const avail=bottom-y-2*pad;let h=0,j=i;
      while(j<rows.length&&h+rows[j].h<=avail+0.01){h+=rows[j].h;j++}
      if(j<rows.length)while(j>i+1&&rows[j-1].keep){j--;h-=rows[j].h}
      if(j===i){if(y>topY+0.5){novaPag();continue}h=rows[i].h;j=i+1}
      if(box){doc.setFillColor(...box);doc.rect(L,y,TW,h+2*pad,'F');doc.setFillColor(...col.lin);doc.rect(L,y,1.3,h+2*pad,'F')}
      let yy=y+pad;
      for(let k=i;k<j;k++){if(rows[k].draw)rows[k].draw(yy);yy+=rows[k].h}
      y+=h+2*pad;i=j;
      if(i<rows.length)novaPag();
    }
  }

  /* título */
  const tit=docSubst(m.titulo,v).trim(),sub=docSubst(m.subtitulo,v).trim();
  if(tit||sub){
    const rows=[],tl=+m.tamTit||14;
    if(tit)paraRows(tit,{size:tl,base:'bold',color:col.tit,x:L,width:TW,align:m.altTit||'center',lhf:1.2,gapAfter:sub?1:0}).forEach(r=>rows.push(r));
    if(sub)paraRows(sub,{size:tam+1.5,base:'italic',color:[95,95,95],x:L,width:TW,align:m.altTit||'center',gapAfter:0}).forEach(r=>rows.push(r));
    if(m.linhaTit)rows.push({h:5,draw(yt){doc.setDrawColor(...col.lin);doc.setLineWidth(.5);doc.line(L,yt+3,PW-R,yt+3)}});
    flow(rows,null);y+=tam*MM*entre*.6;
  }
  /* corpo */
  const body=docSubst(m.corpo,v).split('\n');
  let idx=0;
  while(idx<body.length){
    const t=body[idx].trim();
    if(t.startsWith('>')){
      const dbl=t.startsWith('>>'),chunk=[];
      while(idx<body.length){
        const s=body[idx].trim();
        if(dbl?s.startsWith('>>'):(s.startsWith('>')&&!s.startsWith('>>'))){chunk.push(s.replace(dbl?/^>>\s?/:/^>\s?/,''));idx++}else break;
      }
      flow(parse(chunk,L+5,TW-8,'left'),dbl?col.fb:col.fa);y+=3.2;
    }else{
      const chunk=[];
      while(idx<body.length&&!body[idx].trim().startsWith('>')){chunk.push(body[idx]);idx++}
      flow(parse(chunk,L,TW),null);
    }
  }
  /* assinaturas */
  const ass=[];
  if(m.assEmpregado)ass.push([v.nome,'Empregado(a)']);
  if(m.assEmpregadora)ass.push([e.razao||'________________','Representante da empregadora']);
  if(ass.length||m.local){
    y+=8;if(y+ass.length*26+(m.local?16:0)+6>bottom)novaPag();
    doc.setTextColor(0);
    ass.forEach(([n,r])=>{
      y+=14;doc.setDrawColor(0);doc.setLineWidth(.25);doc.line(PW/2-45,y,PW/2+45,y);
      doc.setFont(fonte,'bold');doc.setFontSize(tam);doc.text(n,PW/2,y+5,{align:'center',maxWidth:TW});
      doc.setFont(fonte,'normal');doc.text(r,PW/2,y+10,{align:'center'});y+=12;
    });
    if(m.local){
      y+=12;doc.setFont(fonte,'normal');doc.setFontSize(tam);
      const cid=(e.cidade&&!/^_+$/.test(e.cidade))?e.cidade:'______________________________';
      doc.text(cid+', '+v.dataextenso+'.',PW/2,y,{align:'center'});
    }
  }
  /* rodapé com número de página */
  const N=doc.getNumberOfPages();
  if(m.rodapeTxt&&!(T&&(T.foot||T.footText))){
    for(let p=1;p<=N;p++){
      doc.setPage(p);doc.setFont('helvetica','normal');doc.setFontSize(8);doc.setTextColor(120);
      doc.text(docSubst(m.rodapeTxt,Object.assign({},v,{pagina:p,paginas:N})),PW/2,PH-barH-6,{align:'center',maxWidth:TW});
    }
  }
  return doc;
}

/* ---------- interface ---------- */
const DOC_CAMPOS=[
  ['docNome','nome','s'],['docTitulo','titulo','s'],['docSub','subtitulo','s'],['docCorpo','corpo','s'],
  ['docFonte','fonte','s'],['docAltTit','altTit','s'],['docAlinha','alinha','s'],['docLogo','logo','s'],['docRodTxt','rodapeTxt','s'],
  ['docCTxt','corTexto','s'],['docCTit','corTitulo','s'],['docCSub','corSub','s'],['docCLin','corLinha','s'],
  ['docFA','fundoA','s'],['docFB','fundoB','s'],['docCFaixa','corFaixa','s'],['docBA','barraA','s'],['docBB','barraB','s'],['docBR','barraRod','s'],
  ['docTam','tam','n'],['docTamTit','tamTit','n'],['docTamH','tamH','n'],['docEntre','entre','n'],['docRecuo','recuo','n'],['docMargem','margem','n'],['docLogoW','logoW','n'],
  ['docFaixa','faixa','b'],['docMarca','marca','b'],['docLinhaTit','linhaTit','b'],['docBarRodOn','barraRodOn','b'],
  ['docAssEmp','assEmpregado','b'],['docAssEmpr','assEmpregadora','b'],['docLocal','local','b']
];
function docLeForm(){
  const m=DOCSEL;if(!m)return;const d=docDefaults();
  DOC_CAMPOS.forEach(([id,k,t])=>{
    const el=$(id);if(!el)return;
    if(t==='b')m[k]=el.checked;
    else if(t==='n'){const n=parseFloat(el.value);m[k]=isNaN(n)?d[k]:n}
    else m[k]=el.value;
  });
  m.nome=(m.nome||'').trim()||'Modelo sem nome';
}
function docPoeForm(){
  const m=DOCSEL;
  DOC_CAMPOS.forEach(([id,k,t])=>{
    const el=$(id);if(!el)return;
    if(t==='b')el.checked=!!m[k];else el.value=m[k]??'';
  });
  if($('docLogo').value!==m.logo)$('docLogo').value='auto';
  $('docLogoSt').textContent=m.logoImg?'Logo do modelo: carregada ✓':'Nenhuma logo enviada neste modelo.';
  $('docMarcaSt').textContent=m.marcaImg?'Marca d\'água: carregada ✓':'Nenhuma imagem de marca d\'água.';
  docLista();docPreview();
}
function docLista(){
  const box=$('docLista');if(!box)return;
  const ms=Object.values(DOCMOD).sort((a,b)=>a.nome.localeCompare(b.nome,'pt'));
  box.innerHTML=ms.length?ms.map(m=>`<button type="button" class="doc-item${DOCSEL&&DOCSEL.id===m.id?' on':''}" data-id="${esc(m.id)}"><b>${esc(m.nome)}</b><span>${esc(m.titulo||'(sem título)')}</span></button>`).join(''):'<div class="ext">Nenhum modelo salvo ainda. Monte um ao lado e clique em Salvar modelo.</div>';
  box.querySelectorAll('.doc-item').forEach(b=>b.onclick=()=>{DOCSEL=JSON.parse(JSON.stringify(DOCMOD[b.dataset.id]));docPoeForm()});
}
function docFuncs(){
  const emp=$('docEmp').value;
  const idx=DATA.map((r,i)=>i).filter(i=>DATA[i][1]===emp);
  $('docFunc').innerHTML='<option value="">— em branco (preencher à mão) —</option>'+idx.map(i=>`<option value="${i}">${esc(DATA[i][0])}</option>`).join('');
}
function docLogosOpts(){
  const ks=Object.keys(LOGOS).filter(k=>TPL[k]);
  return '<option value="auto">Timbre da empresa selecionada</option><option value="modelo">Logo enviada neste modelo</option><option value="texto">Só texto (razão social e CNPJ)</option><option value="none">Sem cabeçalho</option>'+ks.map(k=>`<option value="${esc(k)}">${esc(TPLNOME[k]||k)}</option>`).join('');
}
function docPreview(){
  clearTimeout(DOCTM);
  DOCTM=setTimeout(()=>{
    try{
      docLeForm();const ctx=docContexto(),doc=docGeraPDF(DOCSEL,ctx);
      if(DOCURL)URL.revokeObjectURL(DOCURL);
      DOCURL=URL.createObjectURL(doc.output('blob'));
      $('docFrame').src=DOCURL+'#toolbar=0&navpanes=0';
    }catch(err){console.error(err);$('docFrame').removeAttribute('src')}
  },450);
}
function docLeImagem(file,max,cb){
  const fr=new FileReader();
  fr.onload=()=>{const img=new Image();
    img.onload=()=>{
      const r=Math.min(1,max/img.width),c=document.createElement('canvas');
      c.width=Math.round(img.width*r);c.height=Math.round(img.height*r);
      const g=c.getContext('2d'),png=/png|webp|gif|svg/.test(file.type);
      if(!png){g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height)}
      g.drawImage(img,0,0,c.width,c.height);
      cb({d:c.toDataURL(png?'image/png':'image/jpeg',.9),ar:c.width/c.height});
    };
    img.onerror=()=>alert('Não consegui ler essa imagem.');img.src=fr.result};
  fr.readAsDataURL(file);
}
function docInit(){
  const root=$('docView');
  const cor=(id,t)=>`<div><label>${t}</label><input type="color" id="${id}" class="doc-col"></div>`;
  root.innerHTML=`
  <div class="doc-wrap">
    <div class="card doc-side">
      <div class="sel"><div><h2>Modelos prontos</h2></div></div>
      <div id="docProntos" style="margin:8px 0 14px"></div>
      <div class="sel"><div><h2>Modelos salvos</h2><div class="ext">Ficam no banco de dados e valem para todos os usuários.</div></div></div>
      <div style="margin:10px 0"><button class="btn" id="docNovo" type="button">+ Novo modelo em branco</button></div>
      <div id="docLista"></div>
    </div>
    <div class="doc-main">
      <div class="card">
        <div class="grid">
          <div><label>Empresa (dados e timbre)</label><select id="docEmp"></select></div>
          <div><label>Funcionário</label><select id="docFunc"></select></div>
          <div><label>Logo / cabeçalho</label><select id="docLogo"></select></div>
        </div>
      </div>
      <div class="card">
        <h2 class="doc-h">Conteúdo</h2>
        <div class="grid">
          <div style="grid-column:1/-1"><label>Nome do modelo (só para você achar na lista)</label><input id="docNome" maxlength="80"></div>
          <div style="grid-column:1/-1"><label>Título do documento</label><input id="docTitulo" maxlength="160"></div>
          <div style="grid-column:1/-1"><label>Subtítulo (opcional)</label><input id="docSub" maxlength="160"></div>
        </div>
        <label style="margin-top:12px">Texto</label>
        <div class="doc-chips" id="docFmt"></div>
        <textarea id="docCorpo" style="min-height:260px;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13px" placeholder="Digite o texto. Use os botões acima para seções, listas e caixas."></textarea>
        <div class="doc-help"><code># Seção</code> <code>## Subtítulo colorido</code> <code>- item</code> <code>&gt; caixa</code> <code>&gt;&gt; caixa cinza</code> <code>~ itálico</code> <code>---</code> linha &nbsp;·&nbsp; <code>**negrito**</code> &nbsp;·&nbsp; linha em branco = espaço</div>
        <div class="doc-chips" id="docChips"></div>
      </div>
      <div class="card">
        <h2 class="doc-h">Tipografia</h2>
        <div class="grid">
          <div><label>Fonte</label><select id="docFonte"><option value="helvetica">Arial / Helvetica</option><option value="times">Times New Roman</option><option value="courier">Courier</option></select></div>
          <div><label>Texto (pt)</label><input id="docTam" type="number" min="8" max="18" step=".5"></div>
          <div><label>Título (pt)</label><input id="docTamTit" type="number" min="10" max="40" step=".5"></div>
          <div><label>Seções # (pt)</label><input id="docTamH" type="number" min="10" max="24" step=".5"></div>
          <div><label>Alinhamento do título</label><select id="docAltTit"><option value="left">Esquerda</option><option value="center">Centralizado</option><option value="right">Direita</option></select></div>
          <div><label>Alinhamento do texto</label><select id="docAlinha"><option value="justify">Justificado</option><option value="left">Esquerda</option><option value="center">Centralizado</option><option value="right">Direita</option></select></div>
          <div><label>Espaçamento entre linhas</label><input id="docEntre" type="number" min="1" max="3" step=".05"></div>
          <div><label>Recuo do parágrafo (mm)</label><input id="docRecuo" type="number" min="0" max="30"></div>
          <div><label>Margens laterais (mm)</label><input id="docMargem" type="number" min="10" max="35"></div>
        </div>
        <label class="doc-chk" style="margin-top:12px"><input type="checkbox" id="docLinhaTit"> Linha colorida abaixo do título</label>
      </div>
      <div class="card">
        <h2 class="doc-h">Cores</h2>
        <div class="grid">
          ${cor('docCTxt','Texto')}${cor('docCTit','Título e seções')}${cor('docCSub','Subtítulos (##)')}${cor('docCLin','Linhas e barra das caixas')}
          ${cor('docFA','Fundo da caixa (&gt;)')}${cor('docFB','Fundo da caixa cinza (&gt;&gt;)')}
        </div>
      </div>
      <div class="card">
        <h2 class="doc-h">Cabeçalho, marca d'água e rodapé</h2>
        <div class="row" style="margin-bottom:12px">
          <label class="doc-chk"><input type="checkbox" id="docFaixa"> Faixa colorida no cabeçalho</label>
          <label class="doc-chk"><input type="checkbox" id="docMarca"> Marca d'água no fundo</label>
          <label class="doc-chk"><input type="checkbox" id="docBarRodOn"> Barra colorida no rodapé</label>
        </div>
        <div class="grid">
          ${cor('docCFaixa','Cor da faixa')}${cor('docBA','Barra sob a faixa (esquerda)')}${cor('docBB','Barra sob a faixa (direita)')}${cor('docBR','Barra do rodapé')}
          <div><label>Largura da logo (mm)</label><input id="docLogoW" type="number" min="15" max="120"></div>
        </div>
        <div class="doc-up">
          <div><button class="btn sec" type="button" id="docUpLogoBtn">Enviar logo deste modelo…</button><button class="btn sec" type="button" id="docRmLogo">Remover</button><span class="ext" id="docLogoSt"></span><input type="file" id="docUpLogo" accept="image/*" hidden></div>
          <div><button class="btn sec" type="button" id="docUpMarcaBtn">Enviar imagem da marca d'água…</button><button class="btn sec" type="button" id="docRmMarca">Remover</button><span class="ext" id="docMarcaSt"></span><input type="file" id="docUpMarca" accept="image/*" hidden></div>
        </div>
        <label style="margin-top:12px">Texto do rodapé <span class="ext">(use {{pagina}} e {{paginas}} para numerar; vazio = sem texto)</span></label>
        <input id="docRodTxt" maxlength="200">
      </div>
      <div class="card">
        <h2 class="doc-h">Assinaturas</h2>
        <div class="row">
          <label class="doc-chk"><input type="checkbox" id="docAssEmp"> Assinatura do empregado</label>
          <label class="doc-chk"><input type="checkbox" id="docAssEmpr"> Assinatura da empregadora</label>
          <label class="doc-chk"><input type="checkbox" id="docLocal"> Local e data</label>
        </div>
      </div>
      <div class="card" style="display:flex;gap:10px;flex-wrap:wrap">
        <button class="btn" id="docSalva" type="button">Salvar modelo</button>
        <button class="btn" id="docPdf" type="button">Baixar PDF</button>
        <button class="btn sec" id="docDup" type="button">Duplicar</button>
        <button class="btn sec" id="docDel" type="button" style="color:var(--bad)">Excluir</button>
      </div>
    </div>
    <div class="card doc-prev"><div class="sel"><div><h2>Pré-visualização</h2><div class="ext">Atualiza sozinha enquanto você edita.</div></div></div><iframe id="docFrame" title="Pré-visualização do documento"></iframe></div>
  </div>`;
  opcoesEmpresa($('docEmp'));$('docLogo').innerHTML=docLogosOpts();

  $('docProntos').innerHTML=DOC_PRONTOS.map((p,i)=>`<button type="button" class="doc-item" data-i="${i}"><b>${esc(p.nome)}</b><span>${esc(p.desc)}</span></button>`).join('');
  $('docProntos').querySelectorAll('.doc-item').forEach(b=>b.onclick=()=>{DOCSEL=DOC_PRONTOS[+b.dataset.i].build();docPoeForm()});

  $('docFmt').innerHTML=DOC_FMT.map(([t,p])=>`<button type="button" class="doc-chip" data-p="${esc(p)}">${esc(t)}</button>`).join('');
  $('docFmt').querySelectorAll('.doc-chip').forEach(b=>b.onclick=()=>{
    const ta=$('docCorpo'),p=b.dataset.p,s=ta.selectionStart,en=ta.selectionEnd;
    if(p==='**'){
      ta.value=ta.value.slice(0,s)+'**'+ta.value.slice(s,en)+'**'+ta.value.slice(en);
      ta.focus();ta.selectionStart=s+2;ta.selectionEnd=en+2;
    }else{
      const ls=ta.value.lastIndexOf('\n',s-1)+1,ins=p==='---'?'---\n':p;
      ta.value=ta.value.slice(0,ls)+ins+ta.value.slice(ls);ta.focus();ta.selectionStart=ta.selectionEnd=s+ins.length;
    }
    docPreview();
  });
  $('docChips').innerHTML='<span class="ext">Inserir dado automático:</span>'+DOC_VARS.map(([k,t])=>`<button type="button" class="doc-chip" data-k="${k}" title="${esc(t)}">${esc(t)}</button>`).join('');
  $('docChips').querySelectorAll('.doc-chip').forEach(b=>b.onclick=()=>{
    const ta=$('docCorpo'),tag='{{'+b.dataset.k+'}}',s=ta.selectionStart??ta.value.length,e=ta.selectionEnd??s;
    ta.value=ta.value.slice(0,s)+tag+ta.value.slice(e);ta.focus();ta.selectionStart=ta.selectionEnd=s+tag.length;docPreview();
  });
  root.querySelectorAll('input,select,textarea').forEach(el=>{if(el.type!=='file'){el.addEventListener('input',docPreview);el.addEventListener('change',docPreview)}});
  $('docEmp').addEventListener('change',()=>{docFuncs();docPreview()});

  $('docUpLogoBtn').onclick=()=>$('docUpLogo').click();
  $('docUpMarcaBtn').onclick=()=>$('docUpMarca').click();
  $('docUpLogo').onchange=ev=>{const f=ev.target.files[0];ev.target.value='';if(!f)return;
    docLeImagem(f,700,img=>{docLeForm();DOCSEL.logoImg=img;DOCSEL.logo='modelo';docPoeForm()})};
  $('docUpMarca').onchange=ev=>{const f=ev.target.files[0];ev.target.value='';if(!f)return;
    docLeImagem(f,700,img=>{docLeForm();DOCSEL.marcaImg=img;DOCSEL.marca=true;docPoeForm()})};
  $('docRmLogo').onclick=()=>{docLeForm();DOCSEL.logoImg=null;if(DOCSEL.logo==='modelo')DOCSEL.logo='auto';docPoeForm()};
  $('docRmMarca').onclick=()=>{docLeForm();DOCSEL.marcaImg=null;DOCSEL.marca=false;docPoeForm()};

  $('docNovo').onclick=()=>{DOCSEL=docNovo();docPoeForm()};
  $('docSalva').onclick=async()=>{docLeForm();if(!DOCSEL.titulo.trim()&&!DOCSEL.corpo.trim()){alert('Preencha o título ou o texto antes de salvar.');return}
    const ok=await docSalvaBanco(DOCSEL);if(ok){docLista();const b=$('docSalva');b.textContent='Salvo ✓';setTimeout(()=>b.textContent='Salvar modelo',1600)}};
  $('docPdf').onclick=()=>{docLeForm();const ctx=docContexto(),doc=docGeraPDF(DOCSEL,ctx);
    const san=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w]+/g,'_');
    doc.save(san(DOCSEL.nome||'documento')+(ctx.r?'_'+san(ctx.r[0]):'')+'.pdf')};
  $('docDup').onclick=()=>{docLeForm();const c=Object.assign({},DOCSEL,{nome:DOCSEL.nome+' (cópia)'});delete c.id;delete c.atualizado;DOCSEL=docNovo(c);docPoeForm()};
  $('docDel').onclick=async()=>{if(!DOCMOD[DOCSEL.id]){DOCSEL=docNovo();docPoeForm();return}
    if(!confirm('Excluir o modelo "'+DOCSEL.nome+'" do banco de dados?'))return;
    if(await docApagaBanco(DOCSEL.id)){DOCSEL=docNovo();docPoeForm()}};
  docFuncs();DOCSEL=docNovo();DOCINIT=true;docPoeForm();
}
function docAbre(){
  if(!DOCINIT)docInit();
  else{const k=$('docEmp').value;opcoesEmpresa($('docEmp'));if(k)$('docEmp').value=k;$('docLogo').innerHTML=docLogosOpts();$('docLogo').value=DOCSEL.logo;docFuncs();docLista();docPreview()}
}
