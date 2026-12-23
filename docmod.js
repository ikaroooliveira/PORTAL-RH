/* ===== Modelos de documento (timbre da empresa + banco de dados) =====
   Cada modelo é salvo na tabela conta_salario com cpf = "_docmodelo:<id>" (mesmo padrão das logos). */
let DOCMOD={};            // id -> modelo
let DOCSEL=null;          // modelo em edição
let DOCINIT=false,DOCTM=null;

const DOC_VARS=[
  ['nome','Nome do funcionário'],['cpf','CPF'],['cargo','Cargo'],['admissao','Admissão'],
  ['empresa','Empresa (razão social)'],['cnpj','CNPJ'],['endereco','Endereço da empresa'],
  ['cidade','Cidade'],['data','Data (dd/mm/aaaa)'],['dataextenso','Data por extenso']
];
const DOC_EXEMPLO={
  nome:'Declaração de ciência – alteração do período de férias',
  titulo:'DECLARAÇÃO DE CIÊNCIA - ALTERAÇÃO DO PERÍODO DE FÉRIAS',
  corpo:'Eu, **{{nome}}**, inscrita no CPF nº **{{cpf}}**, na qualidade de empregada da empresa **{{empresa}}**, inscrita no CNPJ nº **{{cnpj}}**, declaro que fui informada sobre o cancelamento do período de férias anteriormente programado, em razão de motivo de força maior comunicado pela empregadora.\n\nDeclaro estar ciente de que as férias permanecem devidas e serão reprogramadas para data futura, a ser definida e comunicada oportunamente pela empregadora, com concessão dentro do respectivo prazo legal.\n\nA presente declaração tem por finalidade registrar minha ciência quanto à alteração do agendamento, não representando renúncia ao direito às férias ou aos demais direitos assegurados pela legislação trabalhista.'
};
function docNovo(base){
  return Object.assign({
    id:'m'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),
    nome:'Novo modelo',titulo:'',corpo:'',
    fonte:'helvetica',tam:11,tamTit:14,altTit:'center',alinha:'justify',entre:1.5,recuo:10,margem:18,
    logo:'auto',rodape:true,assEmpregado:true,assEmpregadora:true,local:true
  },base||{});
}

/* ---------- banco ---------- */
async function sbCarregaModelos(){
  const {data,error}=await SB.from('conta_salario').select('cpf,dados').like('cpf','\\_docmodelo:%');
  if(error)throw error;
  DOCMOD={};
  (data||[]).forEach(r=>{if(r.dados&&r.dados.id)DOCMOD[r.dados.id]=r.dados});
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

/* ---------- PDF ---------- */
function docGeraPDF(m,ctx){
  const {jsPDF}=window.jspdf;
  const doc=new jsPDF({unit:'mm',format:'a4',compress:true});
  const PW=210,PH=297,L=+m.margem||18,R=L,TW=PW-L-R,e=ctx.e,v=ctx.vars;
  const fonte=m.fonte||'helvetica';
  const key=m.logo==='auto'?ctx.tpl:(LOGOS[m.logo]?m.logo:null);
  const modo=m.logo==='none'?'none':(m.logo==='texto'||(m.logo==='auto'&&!key))?'texto':'logo';
  const T=modo==='logo'&&key?(TPL[key]||{w:40,pos:'center'}):null;
  const footH=T&&T.foot?T.foot.w/LOGOS[key].ar+6:(T&&T.footText?12:0);
  const bottom=PH-12-footH;
  const addImg=(k,x,y,w)=>{const lg=LOGOS[k];doc.addImage(lg.d,lg.d.startsWith('data:image/png')?'PNG':'JPEG',x,y,w,w/lg.ar)};
  function chrome(){
    let hb=10;
    doc.setDrawColor(150,170,200);doc.setLineWidth(.3);
    if(T){
      const y0=8,lg=LOGOS[key],h=T.w/lg.ar;
      addImg(key,T.pos==='center'?(PW-T.w)/2:L,y0,T.w);
      let rh=0;
      if(T.right){T.right.forEach((t,i)=>{doc.setFont('helvetica',i===0?'bold':'normal');doc.setFontSize(i===0?9:7.5);doc.setTextColor(i===0?89:128);doc.text(t,PW-R,y0+5+i*4,{align:'right'})});rh=T.right.length*4+4}
      hb=y0+Math.max(h,rh)+2;doc.line(L,hb,PW-R,hb);
    }else if(modo==='texto'){
      doc.setFont('helvetica','bold');doc.setFontSize(12);doc.setTextColor(40);
      doc.text(e.razao||'',PW/2,16,{align:'center',maxWidth:TW});
      doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.setTextColor(110);
      doc.text(('CNPJ '+(e.cnpj||'')+(e.end?' · '+e.end:'')).trim(),PW/2,22,{align:'center',maxWidth:TW});
      hb=27;doc.line(L,hb,PW-R,hb);
    }
    if(T&&T.foot){const lg=LOGOS[key],h=T.foot.w/lg.ar;addImg(key,(PW-T.foot.w)/2,PH-8-h,T.foot.w)}
    if(T&&T.footText){doc.setDrawColor(190);doc.setLineWidth(.2);doc.line(L,PH-17,PW-R,PH-17);doc.setFont('helvetica','normal');doc.setFontSize(7);doc.setTextColor(128);doc.text((e.razao||'')+' | CNPJ N° '+(e.cnpj||'')+' | '+(e.end||''),PW/2,PH-13,{align:'center',maxWidth:TW})}
    if(m.rodape&&modo==='texto'){doc.setFont('helvetica','normal');doc.setFontSize(7.5);doc.setTextColor(130);doc.text((e.razao||'')+' • CNPJ '+(e.cnpj||''),PW/2,PH-10,{align:'center',maxWidth:TW})}
    doc.setTextColor(0);doc.setDrawColor(0);doc.setLineWidth(.2);
    return hb+10;
  }
  let y=chrome();
  const novaPag=()=>{doc.addPage();y=chrome()};
  const tam=+m.tam||11,lh=tam*0.3528*(+m.entre||1.5);
  const need=h=>{if(y+h>bottom)novaPag()};

  /* título */
  const tit=docSubst(m.titulo,v).trim();
  if(tit){
    const ts=+m.tamTit||14;doc.setFont(fonte,'bold');doc.setFontSize(ts);
    const lines=doc.splitTextToSize(tit,TW),tlh=ts*0.3528*1.3;
    lines.forEach(l=>{need(tlh);const x=m.altTit==='left'?L:m.altTit==='right'?PW-R:PW/2;doc.text(l,x,y,{align:m.altTit||'center'});y+=tlh});
    y+=lh*.8;
  }
  /* corpo: **negrito**, parágrafos por linha, justificado */
  doc.setFontSize(tam);
  const sp=()=>{doc.setFont(fonte,'normal');doc.setFontSize(tam);return doc.getTextWidth(' ')};
  const spW=sp();
  const pars=docSubst(m.corpo,v).split('\n');
  pars.forEach((p,pi)=>{
    if(!p.trim()){y+=lh*.6;return}
    const words=[];
    p.split('**').forEach((seg,i)=>seg.split(/\s+/).filter(Boolean).forEach(w=>words.push({t:w,b:i%2===1})));
    words.forEach(w=>{doc.setFont(fonte,w.b?'bold':'normal');doc.setFontSize(tam);w.w=doc.getTextWidth(w.t)});
    const lines=[];let cur=[],cw=0,first=true;
    const avail=()=>TW-(first?(+m.recuo||0):0);
    words.forEach(w=>{
      const add=cur.length?spW+w.w:w.w;
      if(cur.length&&cw+add>avail()){lines.push({ws:cur,first,w:cw});cur=[w];cw=w.w;first=false}
      else{cur.push(w);cw+=add}
    });
    if(cur.length)lines.push({ws:cur,first,w:cw,last:true});
    lines.forEach(ln=>{
      need(lh);
      const ind=ln.first?(+m.recuo||0):0,w0=TW-ind;
      let gap=spW,x=L+ind;
      if(m.alinha==='justify'&&!ln.last&&ln.ws.length>1)gap=(w0-(ln.w-(ln.ws.length-1)*spW))/(ln.ws.length-1);
      else if(m.alinha==='center')x=L+(TW-ln.w)/2;
      else if(m.alinha==='right')x=PW-R-ln.w;
      ln.ws.forEach(w=>{doc.setFont(fonte,w.b?'bold':'normal');doc.setFontSize(tam);doc.text(w.t,x,y);x+=w.w+gap});
      y+=lh;
    });
    y+=lh*.45;
  });
  /* assinaturas */
  const ass=[];
  if(m.assEmpregado)ass.push([v.nome,'Empregado(a)']);
  if(m.assEmpregadora)ass.push([e.razao||'________________','Representante da empregadora']);
  if(ass.length||m.local){
    y+=8;need(ass.length*26+(m.local?16:0)+6);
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
  return doc;
}

/* ---------- interface ---------- */
function docLeForm(){
  const m=DOCSEL;if(!m)return;
  m.nome=$('docNome').value.trim()||'Modelo sem nome';
  m.titulo=$('docTitulo').value;m.corpo=$('docCorpo').value;
  m.fonte=$('docFonte').value;m.tam=+$('docTam').value||11;m.tamTit=+$('docTamTit').value||14;
  m.altTit=$('docAltTit').value;m.alinha=$('docAlinha').value;m.entre=+$('docEntre').value||1.5;
  m.recuo=+$('docRecuo').value||0;m.margem=+$('docMargem').value||18;m.logo=$('docLogo').value;
  m.rodape=$('docRodape').checked;m.assEmpregado=$('docAssEmp').checked;m.assEmpregadora=$('docAssEmpr').checked;m.local=$('docLocal').checked;
}
function docPoeForm(){
  const m=DOCSEL;
  $('docNome').value=m.nome;$('docTitulo').value=m.titulo;$('docCorpo').value=m.corpo;
  $('docFonte').value=m.fonte;$('docTam').value=m.tam;$('docTamTit').value=m.tamTit;$('docAltTit').value=m.altTit;
  $('docAlinha').value=m.alinha;$('docEntre').value=m.entre;$('docRecuo').value=m.recuo;$('docMargem').value=m.margem;
  $('docLogo').value=m.logo;if($('docLogo').value!==m.logo)$('docLogo').value='auto';
  $('docRodape').checked=!!m.rodape;$('docAssEmp').checked=!!m.assEmpregado;$('docAssEmpr').checked=!!m.assEmpregadora;$('docLocal').checked=!!m.local;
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
  return '<option value="auto">Timbre da empresa selecionada</option><option value="texto">Só texto (razão social e CNPJ)</option><option value="none">Sem cabeçalho</option>'+ks.map(k=>`<option value="${esc(k)}">${esc(TPLNOME[k]||k)}</option>`).join('');
}
function docPreview(){
  clearTimeout(DOCTM);
  DOCTM=setTimeout(()=>{
    try{
      docLeForm();const ctx=docContexto(),doc=docGeraPDF(DOCSEL,ctx);
      const url=doc.output('bloburl');$('docFrame').src=url+'#toolbar=0&navpanes=0';
    }catch(err){console.error(err);$('docFrame').removeAttribute('src')}
  },450);
}
function docInit(){
  const root=$('docView');
  root.innerHTML=`
  <div class="doc-wrap">
    <div class="card doc-side">
      <div class="sel"><div><h2>Modelos salvos</h2><div class="ext">Ficam no banco de dados e valem para todos os usuários.</div></div></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0"><button class="btn" id="docNovo" type="button">+ Novo modelo</button><button class="btn sec" id="docEx" type="button">Carregar exemplo</button></div>
      <div id="docLista"></div>
    </div>
    <div class="doc-main">
      <div class="card">
        <div class="grid">
          <div><label>Empresa (timbre)</label><select id="docEmp"></select></div>
          <div><label>Funcionário</label><select id="docFunc"></select></div>
          <div><label>Logo / cabeçalho</label><select id="docLogo"></select></div>
        </div>
      </div>
      <div class="card">
        <div class="grid">
          <div style="grid-column:1/-1"><label>Nome do modelo (só para você achar na lista)</label><input id="docNome" maxlength="80"></div>
          <div style="grid-column:1/-1"><label>Título do documento</label><input id="docTitulo" maxlength="160"></div>
        </div>
        <label style="margin-top:12px">Texto</label>
        <textarea id="docCorpo" style="min-height:200px" placeholder="Digite o texto. Use **negrito** e uma linha em branco para separar parágrafos."></textarea>
        <div class="doc-chips" id="docChips"></div>
      </div>
      <div class="card">
        <div class="grid">
          <div><label>Fonte</label><select id="docFonte"><option value="helvetica">Arial / Helvetica</option><option value="times">Times New Roman</option><option value="courier">Courier</option></select></div>
          <div><label>Tamanho do texto (pt)</label><input id="docTam" type="number" min="8" max="18" step=".5"></div>
          <div><label>Tamanho do título (pt)</label><input id="docTamTit" type="number" min="10" max="30" step=".5"></div>
          <div><label>Alinhamento do título</label><select id="docAltTit"><option value="left">Esquerda</option><option value="center">Centralizado</option><option value="right">Direita</option></select></div>
          <div><label>Alinhamento do texto</label><select id="docAlinha"><option value="justify">Justificado</option><option value="left">Esquerda</option><option value="center">Centralizado</option><option value="right">Direita</option></select></div>
          <div><label>Espaçamento entre linhas</label><input id="docEntre" type="number" min="1" max="3" step=".1"></div>
          <div><label>Recuo do parágrafo (mm)</label><input id="docRecuo" type="number" min="0" max="30"></div>
          <div><label>Margens laterais (mm)</label><input id="docMargem" type="number" min="10" max="35"></div>
        </div>
        <div class="row" style="margin-top:12px">
          <label class="doc-chk"><input type="checkbox" id="docAssEmp"> Assinatura do empregado</label>
          <label class="doc-chk"><input type="checkbox" id="docAssEmpr"> Assinatura da empregadora</label>
          <label class="doc-chk"><input type="checkbox" id="docLocal"> Local e data</label>
          <label class="doc-chk"><input type="checkbox" id="docRodape"> Rodapé com CNPJ</label>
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
  $('docChips').innerHTML='<span class="ext">Inserir dado automático:</span>'+DOC_VARS.map(([k,t])=>`<button type="button" class="doc-chip" data-k="${k}" title="${esc(t)}">${esc(t)}</button>`).join('');
  $('docChips').querySelectorAll('.doc-chip').forEach(b=>b.onclick=()=>{
    const ta=$('docCorpo'),tag='{{'+b.dataset.k+'}}',s=ta.selectionStart??ta.value.length,e=ta.selectionEnd??s;
    ta.value=ta.value.slice(0,s)+tag+ta.value.slice(e);ta.focus();ta.selectionStart=ta.selectionEnd=s+tag.length;docPreview();
  });
  root.querySelectorAll('input,select,textarea').forEach(el=>{el.addEventListener('input',docPreview);el.addEventListener('change',docPreview)});
  $('docEmp').addEventListener('change',()=>{docFuncs();docPreview()});
  $('docNovo').onclick=()=>{DOCSEL=docNovo();docPoeForm()};
  $('docEx').onclick=()=>{DOCSEL=docNovo(DOC_EXEMPLO);docPoeForm()};
  $('docSalva').onclick=async()=>{docLeForm();if(!DOCSEL.titulo.trim()&&!DOCSEL.corpo.trim()){alert('Preencha o título ou o texto antes de salvar.');return}
    const ok=await docSalvaBanco(DOCSEL);if(ok){docLista();const b=$('docSalva');b.textContent='Salvo ✓';setTimeout(()=>b.textContent='Salvar modelo',1600)}};
  $('docPdf').onclick=()=>{docLeForm();const ctx=docContexto(),doc=docGeraPDF(DOCSEL,ctx);
    const nm=(ctx.r?ctx.r[0]:'em branco').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w]+/g,'_');
    doc.save((DOCSEL.nome||'documento').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w]+/g,'_')+'_'+nm+'.pdf')};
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
