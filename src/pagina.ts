// pagina.ts — azul-vidro: regras fixadas em destaque, papéis de admin
// e medidor ruído × sinal.

export const PAGINA = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>ARA 244 — Grupos de Mensagens</title>
<style>
*{box-sizing:border-box}body{margin:0;font-family:Inter,system-ui,Arial,sans-serif;color:#e8f4ff;
background:radial-gradient(880px 470px at 88% -10%,#1d4ed866 0,transparent 60%),
radial-gradient(680px 430px at 0 0,#0ea5e955 0,transparent 55%),#071224;min-height:100vh}
header{max-width:1120px;margin:0 auto;padding:28px 20px 6px;display:flex;flex-wrap:wrap;
gap:18px;justify-content:space-between;align-items:center}
h1{margin:0;font-size:34px}h1 span{color:#38bdf8}
.sub{color:#a9cdf5;margin:5px 0 0}
.grande{font-size:56px;font-weight:900;line-height:1;text-align:right}
.grande small{font-size:17px;color:#7dd3fc}
nav{display:flex;gap:8px;flex-wrap:wrap;max-width:1120px;margin:14px auto 0;padding:0 20px}
nav button{background:#ffffff10;color:#dbeafe;border:1px solid #38bdf844;border-radius:999px;
padding:8px 16px;font:inherit;cursor:pointer;backdrop-filter:blur(8px)}
nav button.ativo{background:linear-gradient(90deg,#2563eb,#38bdf8);color:#fff;font-weight:800;border-color:transparent}
main{max-width:1120px;margin:0 auto;padding:18px 20px 42px;display:grid;
grid-template-columns:1fr 1fr;gap:18px}
@media(max-width:880px){main{grid-template-columns:1fr}}
.cartao{background:linear-gradient(160deg,#ffffff14,#ffffff08);border:1px solid #ffffff22;
border-radius:22px;padding:20px;backdrop-filter:blur(16px);box-shadow:0 18px 40px #000a}
.cartao h2{margin:0 0 14px;font-size:19px}
.fixada{grid-column:1/-1;border-color:#38bdf866;
background:linear-gradient(130deg,#1e3a8a88,#0c2a4d88)}
.fixada .pin{font-size:13px;letter-spacing:1px;color:#7dd3fc;font-weight:800}
.regra{display:flex;gap:12px;padding:10px 0;border-bottom:1px dashed #ffffff26;line-height:1.5}
.regra .n{background:#38bdf8;color:#082f49;border-radius:50%;width:26px;height:26px;flex:none;
display:flex;align-items:center;justify-content:center;font-weight:900}
.cobertura{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.tema{padding:5px 13px;border-radius:999px;font-size:13px;font-weight:700}
.tema.sim{background:#38bdf833;border:1px solid #38bdf8;color:#bae6fd}
.tema.nao{background:#fb718522;border:1px dashed #fb7185;color:#fecdd3}
.papel{display:flex;justify-content:space-between;align-items:center;padding:11px 0;
border-bottom:1px dashed #ffffff24}
.papel b{font-size:17px}.papel .qtd{font-size:24px;font-weight:900;color:#7dd3fc}
.medidor{height:26px;border-radius:99px;overflow:hidden;display:flex;background:#ffffff1a;margin:8px 0}
.medidor i{display:block;height:100%}
.sinal-bar{background:linear-gradient(90deg,#2563eb,#38bdf8)}
.ruido-bar{background:linear-gradient(90deg,#fb7185,#f43f5e)}
.neutro-bar{background:#64748b}
.legenda{display:flex;gap:16px;flex-wrap:wrap;color:#a9cdf5;font-size:14px}
.sinalizada{padding:11px 0;border-bottom:1px dashed #ffffff24;line-height:1.5}
.motivo{display:inline-block;padding:2px 10px;border-radius:999px;background:#fb718522;
border:1px solid #fb718566;color:#fecdd3;font-size:12px;margin:5px 4px 0 0}
textarea{width:100%;min-height:150px;background:#00000055;color:#e8f4ff;border:1px solid #ffffff30;
border-radius:14px;padding:12px;font:12px ui-monospace,monospace}
button.acao{background:linear-gradient(90deg,#2563eb,#38bdf8);color:#fff;border:0;border-radius:999px;
padding:10px 20px;font:inherit;font-weight:900;cursor:pointer}
.nota{color:#a9cdf5;font-size:13px;line-height:1.5}
</style></head><body>
<header><div><h1>ARA 244 · Grupos <span>de Mensagens</span></h1>
<p class="sub">Organização e regras para grupos grandes — 127.0.0.1:2440</p></div>
<div><div class="grande" id="organizacao">–<small>/100</small></div>
<p class="nota" style="text-align:right">índice de organização</p></div></header>
<nav id="abas"></nav>
<main>
<section class="cartao fixada" id="sec-regras"><span class="pin">📌 MENSAGEM FIXADA · <span id="grupo">…</span></span>
<div id="regras"></div><div class="cobertura" id="cobertura"></div>
<p class="nota" id="cobertura-nota"></p></section>
<section class="cartao" id="sec-papeis"><h2>Papéis e equipe</h2><div id="papeis"></div>
<p class="nota" id="equipe-nota"></p></section>
<section class="cartao" id="sec-sinal"><h2>Ruído × sinal</h2>
<div class="medidor" id="medidor"></div><div class="legenda" id="legenda"></div>
<p class="nota" id="tipos"></p></section>
<section class="cartao"><h2>Mensagens sinalizadas</h2><div id="sinalizadas"></div></section>
<section class="cartao"><h2>Recomendações</h2><div id="recomendacoes"></div>
<p class="nota" id="nota"></p></section>
<section class="cartao" style="grid-column:1/-1"><h2>Analisar meu grupo</h2>
<p class="nota">Cole o JSON com grupo, membros, regras, papéis e mensagens recentes.
Tudo local; segredos são mascarados (••••).</p>
<textarea id="entrada" aria-label="JSON do grupo"></textarea>
<p><button class="acao" id="analisar">Conferir a organização</button></p>
<p class="nota" id="resultado"></p></section>
</main>
<script>
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const abas=[['regras','Regras fixadas'],['papeis','Papéis'],['sinal','Ruído × sinal']];
document.getElementById('abas').innerHTML=abas.map(([id,n],i)=>
 '<button data-alvo="sec-'+id+'" class="'+(i?'':'ativo')+'">'+n+'</button>').join('');
document.querySelectorAll('#abas button').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('#abas button').forEach(x=>x.classList.remove('ativo'));
 b.classList.add('ativo');
 document.getElementById(b.dataset.alvo).scrollIntoView({behavior:'smooth'});});
function mostrar(d){
 document.getElementById('organizacao').innerHTML=d.organizacao+'<small>/100</small>';
 document.getElementById('grupo').textContent=d.grupo+' · '+d.membros+' membros';
 document.getElementById('regras').innerHTML=d.regras_fixadas.map((r,i)=>
  '<div class="regra"><span class="n">'+(i+1)+'</span><span>'+esc(r)+'</span></div>').join('')||
  '<p class="nota">Nenhuma regra fixada ainda.</p>';
 document.getElementById('cobertura').innerHTML=d.cobertura_regras.map(c=>
  '<span class="tema '+(c.coberto?'sim':'nao')+'">'+(c.coberto?'✓ ':'✗ ')+esc(c.tema)+'</span>').join('');
 document.getElementById('cobertura-nota').textContent=d.temas_cobertos+' de '+d.total_temas+
  ' temas essenciais cobertos nas regras.';
 document.getElementById('papeis').innerHTML=d.papeis.map(p=>
  '<div class="papel"><b>'+esc(p.nome)+'</b><span class="qtd">'+p.quantidade+'</span></div>').join('');
 document.getElementById('equipe-nota').textContent=d.administradores_e_moderadores+
  ' admins/moderadores para '+d.membros+' membros = '+d.membros_por_admin+
  ' membros por pessoa da equipe ('+(d.equipe_proporcional?'proporcional':'equipe enxuta')+').';
 const m=d.mensagens, neutroPct=100-m.sinal_pct-m.ruido_pct;
 document.getElementById('medidor').innerHTML=
  '<i class="sinal-bar" style="width:'+m.sinal_pct+'%"></i>'+
  '<i class="ruido-bar" style="width:'+m.ruido_pct+'%"></i>'+
  '<i class="neutro-bar" style="width:'+neutroPct+'%"></i>';
 document.getElementById('legenda').innerHTML=
  '<span>🔵 sinal '+m.sinal+' ('+m.sinal_pct+'%)</span>'+
  '<span>🔴 ruído '+m.ruido+' ('+m.ruido_pct+'%)</span>'+
  '<span>⚪ neutro '+m.neutro+' ('+neutroPct+'%)</span>';
 document.getElementById('tipos').textContent='Por tipo: '+
  Object.entries(m.por_tipo).map(([t,n])=>t+' '+n).join(' · ')+
  ' — de '+m.total+' mensagens recentes.';
 document.getElementById('sinalizadas').innerHTML=d.sinalizadas.map(s=>
  '<div class="sinalizada"><b>'+esc(s.autor)+'</b> <span class="nota">('+esc(s.papel)+
  ' · '+esc(s.tipo)+')</span><br>'+esc(s.texto)+'<br>'+
  s.motivos.map(x=>'<span class="motivo">'+esc(x)+'</span>').join('')+'</div>').join('')||
  '<p class="nota">Nenhuma mensagem sinalizada. 🎉</p>';
 document.getElementById('recomendacoes').innerHTML=d.recomendacoes.map(r=>
  '<div class="regra"><span class="n">→</span><span>'+esc(r)+'.</span></div>').join('');
 document.getElementById('nota').textContent=d.nota+'.';
}
fetch('/api/demo').then(r=>r.json()).then(mostrar);
document.getElementById('analisar').onclick=async()=>{
 let corpo; try{corpo=JSON.parse(document.getElementById('entrada').value)}
 catch(e){document.getElementById('resultado').textContent='JSON inválido: '+e.message;return}
 const r=await fetch('/api/analisar',{method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify(corpo)});
 const d=await r.json();
 document.getElementById('resultado').textContent=d.erro?('⚠️ '+d.erro):
  '✅ Organização '+d.organizacao+'/100 · sinal '+d.mensagens.sinal_pct+'%.';
 if(!d.erro)mostrar(d);
};
</script></body></html>
`;
