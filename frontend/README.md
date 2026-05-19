<h1 align="center">
  ☾ Bootcamp Sysmap 2026 — Front-end ☽
</h1>

<p align="center">
  Interface web desenvolvida para o módulo front-end do Bootcamp Fullstack 2026-1 da Sysmap Solutions.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-111111?style=flat-square&logo=react"/>
  <img src="https://img.shields.io/badge-TypeScript-6-222244?style=flat-square&logo=typescript"/>
  <img src="https://img.shields.io/badge/Vite-8-252525?style=flat-square&logo=vite"/>
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-1f2a44?style=flat-square&logo=tailwindcss"/>
  <img src="https://img.shields.io/badge/Docker-ready-252525?style=flat-square&logo=docker"/>
  <img src="https://img.shields.io/badge/Vitest-4-2f4f2f?style=flat-square&logo=vitest"/>
</p>

---

## ✦ Sumário

- [Sobre o Projeto](#-sobre-o-projeto)
- [Tecnologias](#-tecnologias)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Pré-requisitos](#-pré-requisitos)
- [Como Rodar com Docker](#-como-rodar-com-docker)
- [Como Rodar o Front-end](#-como-rodar-o-front-end)
- [Variáveis de Ambiente](#-variáveis-de-ambiente)
- [Fluxo Principal para Testar](#-fluxo-principal-para-testar)
- [Tipos de Atividade](#-tipos-de-atividade)
- [Atividades e Cards](#-atividades-e-cards)
- [Perfil, XP e Conquistas](#-perfil-xp-e-conquistas)
- [Rotas da Interface](#-rotas-da-interface)
- [Integração com a API](#-integração-com-a-api)
- [Testes Automatizados](#-testes-automatizados)
- [Decisões e Desafios](#-decisões-e-desafios)

---

## ✦ Sobre o Projeto

O FitMeet é uma aplicação web para uma plataforma de atividades esportivas. A proposta da interface é permitir que usuários criem conta, façam login, escolham preferências, encontrem atividades por modalidade, visualizem detalhes dos eventos, criem novas atividades, realizem inscrições e acompanhem o próprio perfil.

A aplicação foi construída consumindo a API local disponibilizada em `http://localhost:3000`. O ambiente de apoio roda com Docker Compose, usando back-end, PostgreSQL e LocalStack S3 para manter a experiência próxima do fluxo completo pedido no projeto.

---

## ✦ Tecnologias

| Tecnologia | Uso no projeto |
|---|---|
| React 19 | Construção das telas e componentes |
| TypeScript 6 | Tipagem das páginas, hooks, API e utilitários |
| Vite 8 | Servidor de desenvolvimento e build |
| Tailwind CSS 4 | Estilização da interface |
| React Router 7 | Rotas públicas e protegidas |
| Lucide React | Ícones usados em ações e estados da UI |
| Leaflet + React Leaflet | Mapa de localização das atividades |
| Vitest | Testes automatizados |
| Testing Library | Testes de comportamento dos componentes |
| Docker Compose | Ambiente local com API, banco e S3 |

---

## ✦ Estrutura do Projeto

```text
fitmeet/                                      # raiz do projeto front-end
├── src/                                      # código-fonte da aplicação
│   ├── api/                                  # cliente HTTP e chamadas para a API
│   │   ├── activities.ts                     # listagem, criação e ações em atividades
│   │   ├── activityTypes.ts                  # tipos de atividade
│   │   ├── auth.ts                           # login e cadastro
│   │   ├── client.ts                         # configuração base do fetch
│   │   ├── participation.ts                  # inscrição, cancelamento e check-in
│   │   ├── types.ts                          # tipos compartilhados da API
│   │   └── users.ts                          # perfil, avatar e desativação
│   ├── components/                           # componentes reutilizáveis
│   ├── contexts/                             # contexto de autenticação
│   ├── hooks/                                # hooks para dados de atividades e tipos
│   ├── pages/                                # páginas principais
│   │   ├── HomePage.tsx                      # tela inicial
│   │   ├── ActivityTypePage.tsx              # listagem por modalidade
│   │   ├── LoginPage.tsx                     # login
│   │   ├── RegisterPage.tsx                  # cadastro
│   │   ├── ProfilePage.tsx                   # perfil, nível e conquistas
│   │   └── EditProfilePage.tsx               # edição de dados e preferências
│   ├── utils/                                # CPF, storage, datas e imagens
│   ├── App.tsx                               # definição das rotas
│   ├── index.css                             # estilos globais e tokens visuais
│   └── main.tsx                              # entrada da aplicação
├── test/                                     # testes automatizados
├── compose.yml                               # back-end, PostgreSQL e LocalStack
├── package.json                              # scripts e dependências
└── vite.config.ts                            # configuração do Vite e Vitest
```

---

## ✦ Pré-requisitos

Para rodar o front-end:

- Node.js
- npm

Para rodar o ambiente completo:

- Docker Desktop
- Docker Compose

Antes de executar os comandos Docker, é necessário abrir o Docker Desktop e confirmar que o daemon está ativo.

---

## ✦ Como Rodar com Docker

Na raiz do projeto:

```bash
docker compose up -d
```

Serviços iniciados:

| Serviço | Porta | Descrição |
|---|---:|---|
| API | `3000` | Back-end consumido pela interface |
| PostgreSQL | `5432` | Banco de dados da aplicação |
| LocalStack | `4566` | S3 local usado para imagens |

Para ver os containers:

```bash
docker compose ps
```

Para acompanhar os logs da API:

```bash
docker compose logs -f app
```

Para parar os serviços:

```bash
docker compose down
```

O PostgreSQL usa volume persistente no Docker Compose, então os dados locais não são perdidos ao parar os containers.

---

## ✦ Como Rodar o Front-end

Instalar as dependências:

```bash
npm install
```

Iniciar o servidor local:

```bash
npm run dev
```

A interface ficará disponível em:

```text
http://localhost:5173
```

Build de produção:

```bash
npm run build
```

Preview do build:

```bash
npm run preview
```

---

## ✦ Variáveis de Ambiente

| Variável | Valor padrão | Descrição |
|---|---|---|
| `VITE_API_URL` | `http://localhost:3000` | URL base da API usada pelo front-end |

Sem arquivo `.env`, o projeto já usa a API local em `http://localhost:3000`.

Exemplo de `.env`:

```text
VITE_API_URL=http://localhost:3000
```

---

## ✦ Fluxo Principal para Testar

### 1. Subir o back-end

```bash
docker compose up -d
```

### 2. Iniciar o front-end

```bash
npm run dev
```

### 3. Criar usuário

Abra:

```text
http://localhost:5173/cadastro
```

Preencha nome, e-mail, CPF e senha. Após o cadastro, o usuário pode seguir para login e preferências.

### 4. Fazer login

Abra:

```text
http://localhost:5173/login
```

Depois do login, o token é salvo no storage do navegador e enviado nas próximas requisições autenticadas.

### 5. Definir preferências

Ao entrar pela primeira vez, selecione os tipos de atividade preferidos. As preferências são salvas na API e usadas para destacar recomendações.

### 6. Listar e filtrar atividades

A home exibe os tipos de atividade e os cards de eventos disponíveis. Ao clicar em uma modalidade, a interface abre a rota:

```text
/atividades/:typeId
```

### 7. Participar de uma atividade

No detalhe da atividade, o usuário pode se inscrever, cancelar a inscrição ou fazer check-in quando o evento permitir.

### 8. Acompanhar o perfil

Na rota `/perfil`, o usuário visualiza nível, XP, troféus, conquistas, atividades criadas e histórico de participação.

---

## ✦ Tipos de Atividade

Os tipos de atividade são carregados pelo endpoint:

```text
GET /activities/types
```

A interface usa primeiro a imagem retornada pela API no campo `image`. Se a imagem não carregar, entra um fallback local para manter o layout funcionando.

| Tipo | Fallback local |
|---|---|
| Futebol | `public/assets/type-futebol.jpg` |
| Basquete | `public/assets/type-basquete.jpg` |
| Caminhada | `public/assets/type-caminhada.jpg` |
| Vôlei | `public/assets/type-volei.jpg` |

Essa decisão mantém a tela alinhada ao Figma quando a API está com as imagens corretas e evita card quebrado quando algum arquivo do S3 local ainda não foi carregado.

---

## ✦ Atividades e Cards

Os cards de atividade possuem duas versões principais:

| Componente | Uso |
|---|---|
| `ActivityCard` | Card maior usado em listagens principais |
| `ActivityCardSmall` | Card compacto usado em histórico e listas menores |

Para deixar o visual consistente com o modelo, os cards usam imagens padronizadas do projeto:

| Uso | Arquivo |
|---|---|
| Card grande | `public/assets/activity-card-photo.jpg` |
| Card compacto | `public/assets/activity-card-small-photo.jpg` |

As datas são formatadas em `src/utils/time.ts`, e os textos de modalidade, endereço e imagem passam pelos utilitários de `src/utils/formatters.ts`.

---

## ✦ Perfil, XP e Conquistas

A página de perfil concentra as informações do usuário autenticado:

| Área | Descrição |
|---|---|
| Dados pessoais | Avatar, nome, e-mail e edição de perfil |
| Nível | Número do nível, troféus e progresso de XP |
| Conquistas | Medalhas desbloqueadas ou bloqueadas |
| Minhas atividades | Eventos criados pelo usuário |
| Histórico | Atividades em que o usuário participou |

O card de nível foi ajustado para seguir a referência visual do projeto: texto e número à esquerda, troféus ao centro, pontuação à direita e barra verde na parte inferior.

---

## ✦ Rotas da Interface

| Rota | Descrição | Protegida |
|---|---|---|
| `/login` | Login do usuário | Não |
| `/cadastro` | Cadastro de usuário | Não |
| `/` | Home com atividades e recomendações | Sim |
| `/atividades/:typeId` | Listagem filtrada por tipo | Sim |
| `/perfil` | Perfil, XP e conquistas | Sim |
| `/perfil/editar` | Edição de dados, avatar e preferências | Sim |

As rotas protegidas usam o contexto de autenticação para redirecionar usuários sem token para a tela de login.

---

## ✦ Integração com a API

| Área | Endpoint principal |
|---|---|
| Cadastro | `POST /auth/register` |
| Login | `POST /auth/sign-in` |
| Usuário | `GET /user` |
| Preferências | `POST /user/preferences/define` |
| Avatar | `PUT /user/avatar` |
| Tipos de atividade | `GET /activities/types` |
| Listagem de atividades | `GET /activities` |
| Todas as atividades | `GET /activities/all` |
| Criadas pelo usuário | `GET /activities/user/creator` |
| Participações do usuário | `GET /activities/user/participant` |
| Criar atividade | `POST /activities/new` |
| Inscrição | `POST /activities/{id}/subscribe` |
| Cancelar inscrição | `DELETE /activities/{id}/unsubscribe` |
| Check-in | `PUT /activities/{id}/check-in` |
| Desativar conta | `DELETE /user/deactivate` |

As chamadas ficam centralizadas em `src/api`, e o cliente base adiciona o token salvo no navegador nas rotas autenticadas.

---

## ✦ Testes Automatizados

Rodar todos os testes:

```bash
npm run test:run
```

Rodar lint:

```bash
npm run lint
```

Rodar build:

```bash
npm run build
```

Os testes automatizados cobrem cadastro, login, validação de CPF, normalização de respostas da API e utilitários de data.

---

## ✦ Decisões e Desafios

Durante a construção, organizei o front-end separando as responsabilidades principais por pasta. As chamadas externas ficaram em `src/api`, os componentes reutilizáveis em `src/components`, as telas em `src/pages` e as regras pequenas de formatação em `src/utils`. Essa divisão deixa o projeto simples de navegar e facilita ajustes sem precisar mexer em várias telas ao mesmo tempo.

Um dos pontos mais importantes foi manter a interface próxima do Figma. Para isso, preservei a tipografia do projeto, usei os assets corretos para tipos de atividade, mantive os cards com proporções fixas e ajustei a página de perfil para exibir o nível, os troféus e as conquistas com o mesmo peso visual da referência.

Na integração, concentrei o tratamento de token, erros de conexão e normalização de resposta no cliente HTTP e nos arquivos de API. Assim, as páginas ficam mais limpas e conseguem focar no comportamento da tela: carregar dados, exibir estados vazios, abrir modais e disparar ações do usuário.

O resultado é uma interface completa para testar o fluxo principal do FitMeet: cadastro, login, preferências, listagem de atividades, filtro por modalidade, criação de eventos, inscrição, cancelamento, perfil, XP, troféus e conquistas.

---

<p align="center">
  Feito com código, café e paciência.
</p>
