# Radar Urbano — MVP Aplicativo Híbrido

> Padrão sugerido de repositório no GitHub: `mvp-alunoXX-radar-urbano` (substitua `XX` pelo seu número e ajuste o nome do tema, se necessário).

## 1. Briefing e Ideação do Projeto

- **Problema Real:** Problemas de infraestrutura urbana (buracos em vias, iluminação queimada, descarte irregular e sinalização danificada) demoram a ser mapeados porque o cidadão não possui um canal rápido que registre evidência visual e localização exata em poucos segundos.
- **Solução (MVP):** Aplicativo híbrido mobile-first para registro colaborativo de ocorrências urbanas, integrando captura de foto, geolocalização GPS, notificação local de confirmação e sincronização em nuvem com autenticação e segurança via RLS.

## 2. Arquitetura e Fluxo das Telas Principais

```text
[ 1. Login / Cadastro ]
        │  (Supabase Auth ou Modo Demo Local)
        ▼
[ 2. Feed / Listagem Principal (CRUD) ]
        │  • Busca e filtro por categoria
        │  • Atualização de status (Aberto → Em Análise → Resolvido)
        │  • Edição e exclusão de registros do próprio usuário
        ▼
[ 3. Tela de Ação Nativa ]
        │  • Câmera (@capacitor/camera)
        │  • GPS (@capacitor/geolocation)
        │  • Notificação Local (@capacitor/local-notifications)
```

## 3. Stack Tecnológica

- **Frontend:** React + Vite + Tailwind CSS
- **Runtime Híbrido:** Capacitor (`@capacitor/core`, `@capacitor/cli`)
- **APIs Nativas:**
  - `@capacitor/camera`
  - `@capacitor/geolocation`
  - `@capacitor/local-notifications`
- **Backend / Banco / Auth:** Supabase (`@supabase/supabase-js`) com PostgreSQL + Row Level Security (RLS)

## 4. Configuração do Banco de Dados (Supabase SQL + RLS)

1. Acesse o painel do seu projeto no **Supabase** → **SQL Editor**.
2. Copie e execute o conteúdo completo do arquivo [`supabase/schema.sql`](supabase/schema.sql).
3. O script cria a tabela `public.ocorrencias`, ativa o **RLS** e configura políticas de leitura para usuários autenticados e escrita/edição/exclusão restrita ao autor (`auth.uid() = user_id`).

## 5. Como Executar Localmente

```bash
# Instalar dependências
npm install

# Rodar em modo desenvolvimento
npm run dev

# Gerar build de produção
npm run build

# Sincronizar com plataformas nativas do Capacitor (após adicionar android/ios)
npx cap sync
```

### Variáveis de Ambiente

Copie `.env.example` para `.env` e preencha com as credenciais do seu projeto Supabase:

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-publica
```

## 6. Subir para o GitHub

Crie o repositório remoto no GitHub seguindo o padrão do seu card (`mvp-alunoXX-nome-do-tema`) e execute:

```bash
git remote add origin https://github.com/SEU_USUARIO/mvp-alunoXX-nome-do-tema.git
git push -u origin main
```
