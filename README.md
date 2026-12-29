# Casamento Jéssica & Willian

Site one page do casamento de Jéssica Andrioli e Willian Meirelles, 24 de abril de 2027.
Esta é a **versão 2** (branch `v2`). A versão 1 vive na branch `main` e não é alterada por aqui.
As duas usam a mesma planilha e a mesma chave Pix.
Feito em Next.js (App Router) + TypeScript + Tailwind CSS, pronto para deploy na Vercel.

## Funcionalidades

- Capa de abertura em papel marfim com o monograma, janela oval, trilha sonora e cena em que o
  sol cruza o céu até virar lua (dá para arrastar e reviver o dia)
- Fio dourado que percorre a página inteira, do fim da abertura até a confirmação de presença
- Roleta giratória em volta do contador, foto para raspar, carrossel que passa sozinho, degradê
  do dia para a noite e envelope com lacre que se abre sozinho
- Contador regressivo até a cerimônia
- Nossa história, "o grande dia" e local (com mapas do Google Maps embutidos)
- Lista de presentes com geração de QR code Pix estático (BR Code / EMV), sem gateway de
  pagamento e sem taxas, mais opção "copia e cola"
- Confirmação de presença (RSVP) que grava cada resposta como uma nova linha numa planilha do
  Google Sheets

## Rodando localmente

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). As rotas de API (`/api/pix`, `/api/rsvp`,
`/api/gift-confirm`) exigem as variáveis de ambiente descritas abaixo; sem elas, o site
carrega normalmente mas essas chamadas retornam erro.

## Variáveis de ambiente

Crie um arquivo `.env.local` (nunca commitado) com:

```bash
# Chave Pix do casal (CPF/CNPJ, e-mail, telefone ou chave aleatória) usada para gerar o QR
# code estático de cada presente. Não é uma credencial secreta, mas fica em variável de
# ambiente para facilitar trocar sem mexer no código.
PIX_KEY=

# Opcionais: nome e cidade do recebedor exibidos no QR code Pix (padrão do Banco Central).
# Máximo de 25 e 15 caracteres respectivamente, sem acentos.
PIX_MERCHANT_NAME="JESSICA E WILLIAN"
PIX_MERCHANT_CITY="BENTO GONCALVES"

# Credenciais da conta de serviço do Google (Google Cloud) usada para gravar o RSVP e o
# registro opcional de "já presenteei" na planilha do Google Sheets.
GOOGLE_SHEETS_CLIENT_EMAIL=
GOOGLE_SHEETS_PRIVATE_KEY=
GOOGLE_SHEETS_SHEET_ID=
```

### Como configurar o Google Sheets

1. Crie um projeto no [Google Cloud Console](https://console.cloud.google.com/) e ative a
   **Google Sheets API**.
2. Crie uma **conta de serviço** (Service Account) e gere uma chave no formato JSON.
3. No arquivo JSON baixado, copie `client_email` para `GOOGLE_SHEETS_CLIENT_EMAIL` e
   `private_key` para `GOOGLE_SHEETS_PRIVATE_KEY`. Como a chave privada tem quebras de linha,
   ao colar no painel da Vercel deixe o valor com `\n` literais (a aplicação já converte
   `\n` de volta em quebras de linha reais).
4. Crie uma planilha no Google Sheets com três abas: `RSVP`, `Presentes` e `Convidados` (os
   nomes exatos importam). Compartilhe a planilha com o e-mail da conta de serviço, dando
   permissão de **Editor**.
5. Copie o ID da planilha (o trecho da URL entre `/d/` e `/edit`) para
   `GOOGLE_SHEETS_SHEET_ID`.

Cada confirmação de presença vira uma linha na aba `RSVP`. As colunas A a G são as mesmas que a
versão 1 já usava (data/hora, quem respondeu, Sim/Não, quantidade de acompanhantes que vão, nomes
deles, restrição alimentar, mensagem). A restrição alimentar é uma resposta só por convite, obrigatória
quando alguém vai. Depois vêm H (quem vai), I (quem não vai) e J (total confirmados). Quem responde de
novo gera outra linha: vale a mais recente. Cada clique em "Já presenteei" tenta gravar uma linha
extra na aba `Presentes` (data/hora, presente, valor, nome de quem deu, se informado); essa gravação é apenas um reforço, a
marcação do presente como "dado" já funciona via `localStorage` mesmo se o Sheets falhar.

### Lista de convidados (quem pode confirmar)

Só confirma presença quem está na aba `Convidados`. São três colunas (a terceira é opcional), e a primeira linha é
ignorada (pode ser um título):

| Nome              | Acompanhantes                | Prazo próprio (opcional) |
|-------------------|-------------------------------|---------------|
| Larisse Fontana   | Flávio Fontana                |               |
| Marcos Andrioli   | (deixe vazio se não tiver)     |               |
| Convidado novo    |                               | 28/02/2027    |

Cada linha é um convite. A pessoa digita pelo menos 3 letras, escolhe o nome (o próprio ou o de um
acompanhante) e responde "Vou" ou "Não vou" por todos do convite. Não há campo livre para incluir
gente de fora, e o servidor recusa nomes que não são do convite. Alterações na planilha aparecem
no site em até 1 minuto.

Para testar sem planilha, rode `npm run dev` sem as variáveis do Google: o site usa uma lista de
exemplo (`DEMO` em `lib/guests.ts`) e não grava nada.

### Prazo do RSVP e convidados novos

O prazo geral é 31 de janeiro de 2027 até 23h59 (`RSVP_DEADLINE` em `lib/wedding.ts`). Depois dele
a confirmação trava para todos, na página e no servidor.

Se vagarem lugares, adicione o convidado novo na aba `Convidados` com uma data na coluna C (ex:
`28/02/2027`). A confirmação reabre só para esse convite, até o fim daquele dia; os demais
continuam travados. A data só serve para estender o prazo: vazia, inválida ou anterior ao prazo
geral, vale o geral.

### Como configurar o Pix

Basta preencher `PIX_KEY` com a chave Pix do casal. O QR code é gerado sob demanda pela rota
`/api/pix`, que monta o payload BR Code (padrão EMV do Banco Central) com o valor fixo de cada
presente usando a biblioteca [`pix-utils`](https://www.npmjs.com/package/pix-utils) e o
renderiza no navegador com [`qrcode.react`](https://www.npmjs.com/package/qrcode.react). Não
há integração com gateway de pagamento nem cobrança de taxas.

O presente "Pix da Intuição" (`lib/gifts.ts`, `price: null`) gera um Pix **sem valor fixo**:
o campo de valor fica de fora do BR Code, então o convidado digita o quanto quiser enviar
direto no aplicativo do banco. Para criar outro presente assim, basta usar `price: null`; para
o cartão marrom de destaque, adicione `featured: true`. No computador, `wide: true` faz um presente
ocupar a linha toda, com a foto ao lado do texto.

## Sem modo escuro

O site só tem a versão clara e pede para não ser escurecido (`colorScheme` e `darkreader-lock` em
`app/layout.tsx`, `color-scheme` em `app/globals.css`). Um navegador ou extensão que ignore esses
avisos só pode ser desligado no próprio aparelho.

## Imagens e vídeo

Para trocar uma imagem, substitua o arquivo mantendo nome e formato. Medidas recomendadas:

| Onde | Arquivo | Medida |
|---|---|---|
| Cena da abertura, dia | `public/images/v2/panorama-dia.webp` | 3600 x 1230 (mínimo 2400 x 820), fundo transparente |
| Cena da abertura, noite | `public/images/v2/panorama-noite-vitrais.webp` | igual à do dia, mesmo enquadramento |
| Nuvens | `public/images/v2/nuvens.webp` | 1600 x 520, fundo transparente |
| Foto para raspar | `public/images/pedido-de-namoro.jpg` | 1200 x 1600 (3:4) |
| Carrossel | `public/images/casal/` (lista em `lib/gallery.ts`) | 1080 x 1350 (4:5); em outra proporção, ajuste `corte` para não cortar cabeças |
| O grande dia, Cerimônia | `public/images/cerimonia-aquarela.jpg` | 1000 x 1200 (5:6), altar no centro |
| O grande dia, Festa | `public/images/festa-aquarela.jpg` | 1000 x 1200 (5:6), lustre no centro |
| Cores reservadas | `public/images/madrinhas.jpg` e `damas.jpg` (textos e tons em `components/CoresReservadas.tsx`) | 900 x 1125 (4:5), fundo #fdfaf3 |
| Local | `public/images/igreja-sao-bento.jpg` e `casa-da-serra.jpg` | 1600 x 1000 (16:10) |
| Foto de presente | `public/images/gifts/` (campo `image` em `lib/gifts.ts`) | 1200 x 653, assunto no centro |
| Prévia do WhatsApp | `app/opengraph-image.jpg` (hoje, recorte de `casal-11.jpg`) | 1200 x 630, menos de 300 KB |

- **Panorama**: igreja à esquerda (centro perto de 17% da largura) e Casa da Serra à direita
  (perto de 83%). O céu é desenhado pelo código, por isso precisa ser transparente. Se a
  proporção mudar, ajuste `PANORAMA.proporcao` em `components/Hero.tsx`.
- **O grande dia**: cada `Medalhao` de `components/BigDay.tsx` aponta para a sua imagem.
- **Monograma**: `components/icons/Monograma.tsx` (vetor). O ícone da aba é `app/icon.svg`.
- **O pedido de casamento**: vídeo do YouTube, constante `PROPOSAL_VIDEO_ID` em
  `components/OurStory.tsx`.
- Fotos `.HEIC` do iPhone precisam ser convertidas para `.jpg` antes.

## Abertura e música

- **`components/experiencia/CapaConvite.tsx`**: a capa. Não aparece se o convite já foi aberto
  nesta aba, se o link chegou com âncora (ex: `/#presentes`) ou se o visitante prefere menos
  animação. Essa decisão é tomada em `lib/capa.ts`, antes da primeira pintura da página.
- **`components/Hero.tsx`**: a cena do dia. `DURACAO_MS` e `ESPERA_MS` controlam o ritmo.
- **`PlayerMusica.tsx`** + **`AudioContext.tsx`**: botão flutuante que liga e desliga a trilha,
  com pausa automática quando a aba fica oculta ou o vídeo começa.
  A música sempre começa ao abrir a capa. Sem capa (página recarregada ou link com âncora), começa no
  primeiro toque na tela, porque os navegadores proíbem som antes disso. A pausa vale só para a aba.

### Como trocar a trilha sonora

Coloque o novo `.mp3` em `public/audio/` com outro nome (o antigo pode estar guardado no celular de
quem já abriu o site) e ajuste o `src` em `components/experiencia/AudioContext.tsx`.

O volume precisa ser baixado no próprio arquivo, porque o iPhone ignora o volume definido pelo
site. A trilha atual está em cerca de -23 LUFS, com entrada e final suaves:

```bash
ffmpeg -i original.mp3 -map 0:a -af "volume=-10dB,afade=t=in:d=2,afade=t=out:st=152.7:d=4" -b:a 128k public/audio/nova.mp3
```

## Deploy na Vercel

Para a versão 2, crie um **segundo projeto** importando o mesmo repositório e, em Project
Settings → Environments → Production, troque a branch de produção para `v2`. Copie as mesmas
variáveis de ambiente do primeiro projeto.

Se aparecer "No deployments found for v2", o projeto novo ainda não publicou essa branch: envie
qualquer commit para a `v2` e, quando a publicação terminar, salve de novo.

1. Suba o projeto para um repositório Git e importe na [Vercel](https://vercel.com/new).
2. Configure as variáveis de ambiente listadas acima em Project Settings → Environment
   Variables (Production e Preview).
3. Deploy. O domínio sugerido `jessicaewillian.com.br` pode ser adicionado depois em Project
   Settings → Domains.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS v4
- `pix-utils` + `qrcode.react` para o Pix
- `googleapis` (conta de serviço) para o Google Sheets
