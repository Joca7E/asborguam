const fs = require('fs');
const path = require('path');

// Pasta de origem do acervo. Pode conter subpastas.
const PASTA_ACERVO = path.join(__dirname, 'acervo-original', 'fotografias');
const ARQUIVO_SAIDA = path.join(__dirname, 'catalogo-fotografias.html');

const extensoesVisualizaveis = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.bmp', '.avif', '.svg']);
const extensoesImagem = new Set([...extensoesVisualizaveis, '.tif', '.tiff', '.dng', '.heic', '.heif', '.raw']);

function escaparHtml(valor) {
  return String(valor).replace(/[&<>"']/g, caractere => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[caractere]));
}

function caminhoParaUrl(caminhoRelativo) {
  return caminhoRelativo.split(path.sep).map(parte => encodeURIComponent(parte)).join('/');
}

function listarImagens(pasta, base = pasta) {
  if (!fs.existsSync(pasta)) return [];
  return fs.readdirSync(pasta, { withFileTypes: true }).flatMap(item => {
    const completo = path.join(pasta, item.name);
    if (item.isDirectory()) return listarImagens(completo, base);
    if (!item.isFile() || !extensoesImagem.has(path.extname(item.name).toLowerCase())) return [];
    return [{ nome: item.name, relativo: path.relative(base, completo), extensao: path.extname(item.name).toLowerCase() }];
  });
}

if (!fs.existsSync(PASTA_ACERVO)) {
  console.error('Pasta não encontrada: ' + PASTA_ACERVO);
  console.error('Crie acervo-original/fotografias e coloque nela as fotografias extraídas do RAR.');
  process.exit(1);
}

const imagens = listarImagens(PASTA_ACERVO).sort((a, b) => a.relativo.localeCompare(b.relativo, 'pt-BR', { numeric: true, sensitivity: 'base' }));
const cards = imagens.map((imagem, indice) => {
  const url = caminhoParaUrl(path.join('acervo-original', 'fotografias', imagem.relativo));
  const nome = escaparHtml(imagem.nome);
  const pasta = escaparHtml(path.dirname(imagem.relativo) === '.' ? 'Pasta principal' : path.dirname(imagem.relativo));
  const visualizavel = extensoesVisualizaveis.has(imagem.extensao);
  const preview = visualizavel
    ? `<img src="${url}" alt="${nome}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.hidden=false"><div class="sem-preview" hidden>Prévia indisponível</div>`
    : `<div class="sem-preview">Formato ${escaparHtml(imagem.extensao || 'desconhecido')}<br>sem prévia no navegador</div>`;
  return `<article class="cartao" data-busca="${escaparHtml((imagem.nome + ' ' + imagem.relativo).toLocaleLowerCase('pt-BR'))}">
    <div class="miniatura">${preview}<span class="numero">${indice + 1}</span></div>
    <div class="dados"><strong>${nome}</strong><small>${pasta}</small><small>${escaparHtml(imagem.extensao.toUpperCase())}</small></div>
  </article>`;
}).join('\n');

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Catálogo de fotografias — ASBORGUAM</title>
<style>
:root{font-family:Arial,Helvetica,sans-serif;color:#24332b;background:#f5f7f5}*{box-sizing:border-box}body{margin:0}
header{background:#176b45;color:white;padding:26px max(18px,calc((100% - 1200px)/2))}header h1{margin:0 0 8px;font-size:clamp(22px,4vw,32px)}header p{margin:0;line-height:1.5;color:#e5f1e9}
main{max-width:1200px;margin:24px auto;padding:0 18px}.aviso{background:#fff8e6;border:1px solid #ead9a7;border-radius:10px;padding:13px 15px;line-height:1.5;margin-bottom:18px}
.barra{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:18px 0}.barra input{flex:1;min-width:220px;padding:12px;border:1px solid #cbd5ce;border-radius:8px;font-size:16px}.contador{color:#52645a;font-size:14px}
.grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:16px}.cartao{background:white;border:1px solid #dfe6e0;border-radius:10px;overflow:hidden;min-width:0}.miniatura{height:170px;background:#e9eeea;position:relative;display:flex;align-items:center;justify-content:center}.miniatura img{width:100%;height:100%;object-fit:contain}.sem-preview{padding:15px;text-align:center;color:#58675e;font-size:13px;line-height:1.5}.numero{position:absolute;top:8px;left:8px;background:#176b45;color:white;border-radius:20px;padding:4px 8px;font-size:12px}.dados{padding:11px;display:grid;gap:6px;overflow-wrap:anywhere}.dados strong{font-size:14px}.dados small{font-size:12px;color:#64736a}.vazio{padding:30px;text-align:center;color:#64736a;grid-column:1/-1}footer{max-width:1200px;margin:30px auto;padding:0 18px 28px;color:#68766d;font-size:12px}
</style></head><body>
<header><h1>Acervo fotográfico — ASBORGUAM</h1><p>Catálogo interno para consulta e identificação. Os arquivos originais permanecem nas pastas do acervo.</p></header>
<main><div class="aviso"><strong>Importante:</strong> este catálogo é uma ferramenta de organização, não uma página pública. Os nomes dos arquivos foram mantidos. Não altere nem descarte os originais durante a identificação.</div>
<div class="barra"><input id="filtro" type="search" placeholder="Pesquisar pelo nome do arquivo ou pasta..."><span class="contador" id="contador">${imagens.length} arquivo(s)</span></div>
<section class="grade" id="grade">${cards || '<div class="vazio">Nenhuma imagem foi encontrada na pasta do acervo.</div>'}</section></main>
<footer>ASBORGUAM — catálogo local gerado automaticamente. Arquivos não são enviados à internet.</footer>
<script>
const filtro=document.getElementById('filtro');const cartoes=[...document.querySelectorAll('.cartao')];const contador=document.getElementById('contador');
filtro.addEventListener('input',()=>{const termo=filtro.value.trim().toLocaleLowerCase('pt-BR');let visiveis=0;cartoes.forEach(c=>{const mostrar=c.dataset.busca.includes(termo);c.hidden=!mostrar;if(mostrar)visiveis++;});contador.textContent=visiveis+' de '+cartoes.length+' arquivo(s)';});
</script></body></html>`;

fs.writeFileSync(ARQUIVO_SAIDA, html, 'utf8');
console.log(`Catálogo criado: ${ARQUIVO_SAIDA}`);
console.log(`Total de imagens encontradas: ${imagens.length}`);
