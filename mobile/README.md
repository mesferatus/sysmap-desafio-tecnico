<h1 align="center">
  ☾ Bootcamp Sysmap 2026 — Mobile ☽
</h1>

<p align="center">
  Aplicativo mobile desenvolvido para o módulo de React Native do Bootcamp Fullstack 2026-1 da Sysmap Solutions.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React_Native-0.85.3-111111?style=flat-square&logo=react"/>
  <img src="https://img.shields.io/badge/React-19-222244?style=flat-square&logo=react"/>
  <img src="https://img.shields.io/badge-TypeScript-5-252525?style=flat-square&logo=typescript"/>
  <img src="https://img.shields.io/badge/Android-ready-1f2a44?style=flat-square&logo=android"/>
  <img src="https://img.shields.io/badge/Docker-ready-252525?style=flat-square&logo=docker"/>
</p>

---

## ✦ Sumário

- Sobre o Projeto
- Tecnologias
- Estrutura do Projeto
- Pré-requisitos
- Como Rodar o Back-end
- Como Rodar o App Mobile
- Tipos de Atividade
- Atividades e Cards
- Perfil, XP e Conquistas
- Rotas do Aplicativo
- Integração com a API
- Testes e Validação
- Decisões e Desafios

---

## ✦ Sobre o Projeto

O FitMeet é um aplicativo mobile para encontrar pessoas interessadas em praticar atividades físicas em grupo. A proposta é permitir que o usuário crie conta, faça login, escolha preferências, visualize atividades por categoria, participe de eventos, crie suas próprias atividades e acompanhe seu perfil com nível, XP e conquistas.

O app consome a API local disponível em `http://localhost:3000`. No Android Emulator, essa API é acessada pelo endereço `http://10.0.2.2:3000`, que aponta para o `localhost` da máquina.

O ambiente de apoio roda com Docker Compose, usando back-end, PostgreSQL e LocalStack S3 para manter imagens, dados de usuário e atividades funcionando no fluxo completo.

---

## ✦ Tecnologias

| Tecnologia | Uso no projeto |
|---|---|
| React Native 0.85.3 | Construção do aplicativo mobile |
| React 19 | Base da interface e componentes |
| TypeScript 5 | Tipagem das telas, contexto, rotas e modelos |
| React Navigation | Navegação entre login, home, perfil e atividades |
| Axios | Comunicação com a API |
| React Native Keychain | Armazenamento seguro da sessão |
| Phosphor React Native | Ícones usados na interface |
| React Native Image Picker | Seleção de foto de perfil e foto da atividade |
| Docker Compose | Ambiente local com API, banco e S3 |

---

## ✦ Estrutura do Projeto

```text
fitmeet-mobile/                              # raiz do projeto mobile
├── android/                                 # projeto Android nativo
│   ├── app/                                 # aplicação Android
│   └── local.properties                     # configuração local do Android
├── ios/                                     # projeto iOS nativo
├── assets/                                  # fontes usadas no app
├── src/                                     # código-fonte da aplicação
│   ├── api/                                 # cliente HTTP e headers da API
│   ├── assets/                              # tema, imagens e ícones
│   ├── components/                          # componentes reutilizáveis
│   ├── contexts/                            # estado global do app
│   ├── hooks/                               # hooks de acesso ao contexto
│   ├── pages/                               # telas principais
│   │   ├── Login.tsx                        # login
│   │   ├── Register.tsx                     # cadastro
│   │   ├── Home.tsx                         # tela inicial
│   │   ├── Preferences.tsx                  # preferências
│   │   ├── ActivityByCategory.tsx           # listagem por categoria
│   │   ├── ActivityDetail.tsx               # detalhe da atividade
│   │   ├── CreateActivity.tsx               # criação de atividade
│   │   ├── EditActivity.tsx                 # edição de atividade
│   │   ├── Profile.tsx                      # perfil, XP e conquistas
│   │   └── EditProfile.tsx                  # edição do perfil
│   ├── routes/                              # navegação do aplicativo
│   ├── types/                               # modelos TypeScript
│   └── utils/                               # permissões e normalização de dados
├── compose.yml                              # back-end, PostgreSQL e LocalStack
├── package.json                             # scripts e dependências
└── tsconfig.json                            # configuração do TypeScript
```

---

## ✦ Pré-requisitos

Para rodar o app:

- Node.js
- npm
- Android Studio
- Android SDK
- Emulador Android configurado
- JDK compatível com o projeto

Para rodar o ambiente completo:

- Docker Desktop
- Docker Compose

Antes de executar o aplicativo, é importante abrir o Docker Desktop e confirmar que os containers do back-end estão ativos.

---

## ✦ Como Rodar o Back-end

Na raiz do projeto:

```bash
docker compose up -d
```

Serviços iniciados:

| Serviço | Porta | Descrição |
|---|---:|---|
| API | `3000` | Back-end consumido pelo app |
| PostgreSQL | `5432` | Banco de dados da aplicação |
| LocalStack | `4566` | S3 local usado para imagens |

Swagger:

```text
http://localhost:3000/swagger
```

Para ver os containers:

```bash
docker compose ps
```

Para parar os serviços:

```bash
docker compose down
```

---

## ✦ Como Rodar o App Mobile

Instalar as dependências:

```bash
npm install
```

Iniciar o Metro Bundler:

```bash
npm start
```

Em outro terminal, rodar no Android:

```bash
npm run android
```

Também é possível abrir a pasta `android/` no Android Studio, aguardar o Gradle sincronizar, iniciar o emulador pelo Device Manager e rodar pelo botão **Run**.

---

## ✦ Tipos de Atividade

Os tipos de atividade são carregados pelo endpoint:

```text
GET /activities/types
```

O app usa a imagem retornada pela API quando disponível. Se a imagem não carregar, usa assets locais para manter os círculos de categoria funcionando.

| Tipo | Uso no app |
|---|---|
| Running / Futebol | Cards e preferências |
| Walking / Caminhada | Cards e preferências |
| Cycling / Ciclismo | Cards e preferências |
| Yoga | Cards e preferências |
| Health | Cards e preferências |
| Meal plan | Cards e preferências |

---

## ✦ Atividades e Cards

Os cards de atividade aparecem na Home, em atividades por categoria e no Perfil.

| Informação | Exibição |
|---|---|
| Foto | Imagem da atividade ou fallback local |
| Título | Nome da atividade vindo da API |
| Data | Ícone outline de calendário e data formatada |
| Participantes | Ícone outline de usuários e quantidade |
| Privacidade | Cadeado branco em badge verde para atividades privadas |

O app também trata estados diferentes no detalhe da atividade: organizador, participante, inscrição pendente, inscrição aprovada, inscrição negada, check-in e finalização.

---

## ✦ Perfil, XP e Conquistas

A tela de perfil concentra as informações principais do usuário autenticado:

| Área | Descrição |
|---|---|
| Header | Nome, avatar e ações de editar/sair |
| XP | Nível atual, barra de progresso e troféus |
| Conquistas | Medalhas desbloqueadas pelo usuário |
| Suas atividades | Atividades criadas pelo usuário |
| Histórico | Atividades em que o usuário participou |

Quando existem conquistas desbloqueadas, o app exibe a visão de medalhas conforme o estado retornado pelo back-end.

---

## ✦ Rotas do Aplicativo

| Rota interna | Tela |
|---|---|
| `Login` | Login |
| `Register` | Cadastro |
| `Home` | Tela inicial |
| `Preferences` | Preferências |
| `ActivityByCategory` | Atividades por categoria |
| `ActivityDetail` | Descrição da atividade |
| `CreateActivity` | Cadastrar atividade |
| `EditActivity` | Editar atividade |
| `Profile` | Perfil |
| `EditProfile` | Editar perfil |

As rotas autenticadas ficam dentro do fluxo principal do aplicativo. Se não houver sessão ativa, o usuário é enviado para o fluxo de login.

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
| Todas as atividades | `GET /activities/all` |
| Criar atividade | `POST /activities/new` |
| Inscrição | `POST /activities/{id}/subscribe` |
| Sair da atividade | `DELETE /activities/{id}/unsubscribe` |
| Aprovar participante | `PUT /activities/{id}/approve` |
| Check-in | `PUT /activities/{id}/check-in` |
| Finalizar atividade | `PUT /activities/{id}/conclude` |
| Desativar conta | `DELETE /user/deactivate` |

As respostas da API são normalizadas em `src/utils/apiData.ts`, para o app lidar com diferenças como `value`, `activities`, `image`, `imageUrl`, `creator`, `participantCount` e status de inscrição.

---

## ✦ Testes e Validação

Verificar TypeScript:

```bash
npx tsc --noEmit
```

Rodar testes:

```bash
npm test
```

Gerar bundle Android:

```bash
npm exec react-native -- bundle --platform android --dev false --entry-file index.js --bundle-output android/app/src/main/assets/index.android.bundle --assets-dest android/app/src/main/res
```

Instalar no emulador pelo Gradle:

```bash
cd android
./gradlew :app:installDebug
```

---

## ✦ Decisões e Desafios

Durante o desenvolvimento, a organização ficou separada por telas, componentes reutilizáveis, contexto global, rotas e utilitários. Essa divisão ajuda a manter o projeto simples de navegar e facilita ajustes sem misturar regra de negócio com visual.

Um ponto importante foi a integração com o back-end local. O app precisa lidar com token autenticado, imagens vindas do LocalStack, atividades públicas e privadas, participantes pendentes, check-in e finalização de eventos. Para isso, as respostas da API foram normalizadas antes de chegar nas telas.

Também foi necessário cuidar do ambiente Android no Windows. O projeto usa Metro Bundler, emulador do Android Studio e Docker Compose para manter o app rodando junto com o back-end local.

O resultado é um aplicativo mobile completo com cadastro, login, preferências, listagem de atividades, filtro por categoria, criação de eventos, participação, aprovação de participantes, check-in, perfil, XP e conquistas.

---

<p align="center">
  Feito com código, café e paciência.
</p>
