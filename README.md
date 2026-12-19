# olivia-pic · Fotos da festa

Página estática, sem servidor e sem login: os convidados enviam e veem as fotos direto no navegador. As imagens ficam no [Cloudinary](https://cloudinary.com) (plano gratuito).

## Configuração (uma vez só)

1. Crie uma conta gratuita no Cloudinary e anote o **Cloud name**.
2. Em *Settings → Upload → Upload presets*, crie um preset **Unsigned** e anote o nome.
3. Em *Settings → Security*, desmarque **Resource list** em *Restricted media types* (permite listar as fotos pela tag `olivia15`).
4. Edite `CLOUD_NAME` e `UPLOAD_PRESET` no topo de `fotos.js` e publique.

Enquanto isso não for feito, a página mostra "Galeria ainda não configurada".

## Publicação

Em *Settings → Pages* do repositório, publique a branch principal na raiz. O domínio `fotos.olivia.brasidata.com.br` está no arquivo `CNAME`: crie no DNS um registro **CNAME** `fotos.olivia` apontando para `brasidata.github.io` e ative *Enforce HTTPS* em *Settings → Pages*. Para gerar um QR code, use esse endereço.

## Observações

- Quem tiver o link pode enviar imagens; a página pública não apaga fotos. Para remover, use o painel do Cloudinary.
- Fotos grandes são reduzidas no celular antes do envio.
