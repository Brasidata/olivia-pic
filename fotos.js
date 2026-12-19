// Galeria de fotos da festa. Sem servidor: envia e lista direto pelo Cloudinary.
// Preencha os dois valores abaixo (veja o README, seção "Fotos da festa").
const CLOUD_NAME = 'hreuhzjn';
const UPLOAD_PRESET = 'ml_default';   // preset "unsigned"
const TAG = 'olivia15-fotos';                 // tag usada nos envios novos
const LIST_TAGS = [TAG, 'olivia15'];          // tags lidas na galeria (a antiga cobre os testes)
const MAX_SIDE = 2000;                        // reduz fotos grandes antes de enviar
const REFRESH_MS = 30000;

const $ = (id) => document.getElementById(id);
const grid = $('grade'), status = $('status'), input = $('arquivos');
const configured = !CLOUD_NAME.startsWith('SEU_') && !UPLOAD_PRESET.startsWith('SEU_');
const base = `https://res.cloudinary.com/${CLOUD_NAME}`;
const seen = new Set();

function say(text, kind = '') { status.textContent = text; status.dataset.kind = kind; }

function thumb(item) {
  const id = item.public_id;
  const url = `${base}/image/upload/c_limit,w_1600,q_auto,f_auto/v${item.version}/${id}.${item.format}`;
  const small = `${base}/image/upload/c_fill,w_480,h_480,q_auto,f_auto/v${item.version}/${id}.${item.format}`;
  return { id, url, small };
}

function addPhoto(p, prepend = false) {
  if (seen.has(p.id)) return;
  seen.add(p.id);
  const a = document.createElement('a');
  a.href = p.url; a.target = '_blank'; a.rel = 'noopener';
  const img = document.createElement('img');
  img.src = p.small; img.loading = 'lazy'; img.alt = 'Foto da festa';
  a.append(img);
  prepend ? grid.prepend(a) : grid.append(a);
}

async function listTag(tag) {
  const r = await fetch(`${base}/image/list/${tag}.json?t=${Date.now()}`);
  if (r.status === 404) return [];
  if (!r.ok) throw new Error(r.status);
  return (await r.json()).resources;
}

async function load() {
  if (!configured) return say('Galeria ainda não configurada.', 'erro');
  const results = await Promise.allSettled(LIST_TAGS.map(listTag));
  const ok = results.filter((r) => r.status === 'fulfilled');
  if (!ok.length) {
    if (!seen.size) say('Não foi possível carregar as fotos agora. Tente novamente em instantes.', 'erro');
    return;
  }
  const resources = ok.flatMap((r) => r.value);
  resources.sort((a, b) => b.created_at.localeCompare(a.created_at));
  const fresh = resources.map(thumb).filter((p) => !seen.has(p.id));
  // Mais novas primeiro; ao atualizar, as novas entram no topo.
  (seen.size ? fresh.reverse() : fresh).forEach((p) => addPhoto(p, seen.size > 0));
  say(seen.size ? '' : 'Seja o primeiro a enviar uma foto! ✧');
}

function shrink(file) {
  return new Promise((resolve) => {
    if (!file.type.startsWith('image/') || file.type === 'image/gif') return resolve(file);
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
      if (scale === 1 && file.size < 3e6) return resolve(file);
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      c.toBlob((b) => resolve(b || file), 'image/jpeg', 0.85);
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
    img.src = url;
  });
}

async function send(file) {
  const body = new FormData();
  body.append('file', await shrink(file), file.name.replace(/\.\w+$/, '') + '.jpg');
  body.append('upload_preset', UPLOAD_PRESET);
  body.append('tags', TAG);
  const r = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, { method: 'POST', body });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error?.message || r.status);
  const item = await r.json();
  addPhoto(thumb(item), true);
}

input.addEventListener('change', async () => {
  const files = [...input.files].filter((f) => f.type.startsWith('image/'));
  input.value = '';
  if (!files.length) return;
  if (!configured) return say('Galeria ainda não configurada.', 'erro');
  let ok = 0, fail = 0;
  for (const [i, f] of files.entries()) {
    say(`Enviando ${i + 1} de ${files.length}…`);
    try { await send(f); ok++; } catch { fail++; }
  }
  say(fail ? `${ok} enviada(s), ${fail} falhou(aram). Tente de novo.` : `${ok} foto(s) enviada(s). Obrigado! ✧`, fail ? 'erro' : 'ok');
});

load();
setInterval(() => { if (!document.hidden) load(); }, REFRESH_MS);
