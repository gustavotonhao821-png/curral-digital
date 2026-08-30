# Curral Digital — Publicar via GitHub + Cloudflare Pages (sem comando)

Essa versão tem: login, fazendas (várias fazendas, cada uma com seus próprios
dados), convite de clientes, e funciona offline (sincroniza sozinho quando a
internet volta).

## Passo 1 — Criar um banco de dados NOVO (D1)

Esse é um banco **diferente** do que você criou antes — o modelo de dados mudou
(agora é por fazenda, não por usuário).

1. No dashboard do Cloudflare: **Storage & Databases** → **D1 SQL Database** → **Create database**
2. Nome sugerido: `curralagpecus-v2`
3. Abra o banco → aba **Console**
4. Copie o conteúdo do arquivo `schema.sql` (está neste pacote) e cole lá, um `CREATE TABLE` por vez se o Console reclamar de múltiplas linhas (cole e Execute, um de cada vez)
5. Depois de rodar, digite `/tables` e confira se apareceram: `users`, `sessions`, `farms`, `farm_members`, `farm_data`

## Passo 2 — Pegar o "Database ID" do banco novo

1. Ainda na página do banco `curralagpecus-v2`, procure o **Database ID** (geralmente na aba Overview/Settings do banco — é um código longo tipo `c6afd05a-9e61-...`)
2. Copie esse código

## Passo 3 — Preencher o wrangler.toml

1. Abra o arquivo `wrangler.toml` (deste pacote) com o Bloco de Notas
2. Troque `SEU_DATABASE_ID_AQUI` pelo código que você copiou
3. Salve o arquivo

## Passo 4 — Subir os arquivos pro GitHub

1. Crie um repositório novo em github.com (ex: `curral-digital`)
2. Na página do repositório, clique em **"uploading an existing file"**
3. Arraste TODOS os arquivos e pastas deste pacote (`public/`, `functions/`, `schema.sql`, `wrangler.toml`) pra área de upload
4. Clique em **Commit changes**

## Passo 5 — Conectar o Cloudflare a esse repositório

1. No dashboard do Cloudflare: **Workers & Pages** → **Create application** → aba **Pages** → **Connect to Git**
2. Autorize o Cloudflare a acessar sua conta do GitHub
3. Escolha o repositório `curral-digital`
4. Em **Build settings**: pode deixar em branco o "Build command", e em **Build output directory** coloque: `public`
5. Clique em **Save and Deploy**

O Cloudflare vai ler o `wrangler.toml` sozinho e já conectar o banco de dados
automaticamente — não precisa mexer em "Settings → Functions → Bindings" manualmente.

## Atualizando depois de um novo ajuste no app

1. Vá no repositório no GitHub
2. Clique em **"Add file" → "Upload files"**
3. Suba os arquivos novos que eu mandar (substituindo os antigos)
4. Commit changes

O Cloudflare detecta sozinho e publica a nova versão automaticamente — sem
precisar fazer nada no Cloudflare de novo.

## Como funciona agora (fazendas e clientes)

- Depois de logar, você vê a tela **"Suas fazendas"**
- Clique em **"Nova fazenda"** pra criar a primeira
- Dentro da fazenda, se você é o dono, aparece **"Convidar cliente"** — digite o
  nome de usuário da pessoa (ela precisa já ter criado a própria conta antes)
- A pessoa convidada, ao logar, vê o convite em **"Convites pendentes"** e clica
  em **Aceitar** pra passar a ver os mesmos dados daquela fazenda
- Dentro do app, o botão **"trocar"** no topo volta pra tela de fazendas

## Funciona offline

Se não tiver sinal, o app usa os dados salvos no aparelho e deixa você continuar
lançando pesagem normalmente. Quando o sinal voltar, ele sincroniza sozinho.
