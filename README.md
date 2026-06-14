<h1 align="center">
  ☾ Bootcamp Sysmap 2026 — Full Stack ☽
</h1>

<p align="center">
  <img src="https://camo.githubusercontent.com/4599ca1394a99baf1da80abfdad5565500a097734a214f94aaffe16fab2c9b1c/68747470733a2f2f643333356c75757075677379322e636c6f756466726f6e742e6e65742f636d732f66696c65732f3430333630392f313733393739383434322f24703433696a73396e7a7a68" alt="Programa Trainee Sysmap de Excelência Full Stack" width="720"/>
</p>

<p align="center">
  Repositório geral com as entregas desenvolvidas durante o Programa Trainee Sysmap de Excelência Full Stack — 7ª edição.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Back--end-Spring_Boot-111111?style=flat-square&logo=springboot"/>
  <img src="https://img.shields.io/badge/Front--end-React-222244?style=flat-square&logo=react"/>
  <img src="https://img.shields.io/badge/Mobile-React_Native-252525?style=flat-square&logo=react"/>
  <img src="https://img.shields.io/badge/TypeScript-6-1f2a44?style=flat-square&logo=typescript"/>
  <img src="https://img.shields.io/badge/Docker-ready-252525?style=flat-square&logo=docker"/>
</p>

---

## ✦ Sumário

- Sobre o Repositório
- Módulos do Bootcamp
- Projeto Final
- Tecnologias
- Como Rodar
- Entregas
- Decisões e Desafios

---

## ✦ Sobre o Repositório

Este repositório reúne as entregas do projeto FitMeet, desenvolvido durante o Bootcamp Full Stack da Sysmap Solutions. A proposta do projeto é construir uma plataforma de atividades esportivas com API, interface web e aplicativo mobile.

O sistema permite cadastro de usuário, autenticação, definição de preferências, criação de atividades, inscrição em eventos, aprovação de participantes, check-in com código de confirmação, perfil com XP, níveis e conquistas.

A organização foi separada por módulos para deixar cada parte do projeto simples de abrir, rodar e apresentar.

---

## ✦ Módulos do Bootcamp

| Módulo | Entrega | Descrição |
|---|---|---|
| Back-end | `backend/` | API REST com autenticação, regras de negócio, banco de dados, Swagger e Docker |
| Front-end | `frontend/` | Interface web responsiva para consumir a API e testar o fluxo do FitMeet |
| Mobile | `mobile/` | Aplicativo React Native com telas do Figma, navegação, imagens, perfil e atividades |

---

## ✦ Projeto Final

O FitMeet é uma plataforma para conectar pessoas interessadas em praticar atividades físicas em grupo. A aplicação trabalha com atividades públicas e privadas, categorias, participantes, status de inscrição e gamificação.

Principais recursos:

- Cadastro e login de usuários
- Preferências por tipo de atividade
- Listagem de atividades por categoria
- Criação e edição de atividades
- Upload de imagens
- Participação em atividades públicas e privadas
- Aprovação e reprovação de participantes
- Check-in por código de confirmação
- Perfil com nível, XP, troféus e conquistas


---

## ✦ Tecnologias

### Back-end

| Tecnologia | Uso |
|---|---|
| Java 25 | Linguagem principal da API |
| Spring Boot 4 | Base da aplicação REST |
| Spring Security | Autenticação e proteção de rotas |
| JWT | Sessão autenticada |
| Spring Data JPA | Persistência |
| PostgreSQL | Banco de dados |
| Liquibase | Versionamento do schema |
| LocalStack S3 | Armazenamento local de imagens |
| Swagger | Documentação da API |
| JUnit + Mockito | Testes automatizados |

### Front-end

| Tecnologia | Uso |
|---|---|
| React 19 | Construção da interface web |
| TypeScript 6 | Tipagem das telas, hooks e API |
| Vite 8 | Desenvolvimento e build |
| Tailwind CSS 4 | Estilização |
| React Router | Rotas públicas e protegidas |
| Leaflet | Mapa das atividades |
| Vitest | Testes automatizados |

### Mobile

| Tecnologia | Uso |
|---|---|
| React Native 0.85.3 | Aplicativo Android |
| React 19 | Base dos componentes |
| TypeScript 5 | Tipagem do app |
| React Navigation | Navegação entre telas |
| Axios | Comunicação com a API |
| React Native Keychain | Armazenamento seguro da sessão |
| Phosphor Icons | Ícones da interface |
| React Native Image Picker | Seleção de imagens |

---

## ✦ Como Rodar

### Back-end

```bash
cd backend
docker compose up -d
```

Swagger:

```text
http://localhost:8080/swagger-ui/index.html
```

### Front-end

```bash
cd frontend
npm install
npm run dev
```

Interface web:

```text
http://localhost:5173
```

### Mobile

```bash
cd mobile
npm install
npm start
```

Em outro terminal:

```bash
npm run android
```

No Android Emulator, a API local é acessada pelo endereço `http://10.0.2.2`.

---

## ✦ Entregas

| Pasta | Conteúdo |
|---|---|
| `backend/` | API, banco, autenticação, Swagger, S3 local e testes |
| `frontend/` | SPA web com login, home, atividades, perfil e integração com a API |
| `mobile/` | App Android com telas finais, imagens, navegação, atividades, perfil e acessibilidade |

---

## ✦ Decisões e Desafios

O projeto foi organizado separando as responsabilidades principais em três entregas independentes. O back-end concentra as regras de negócio e persistência, o front-end valida a experiência web e o mobile reproduz o fluxo principal em React Native.

Um dos pontos mais importantes foi manter as três partes conversando com a mesma API e respeitando os mesmos estados de atividade: inscrição pendente, aprovação, reprovação, check-in, finalização e histórico.

Também houve cuidado com a apresentação final do repositório: cada módulo possui README próprio, a documentação geral mostra a visão completa do projeto e os arquivos sensíveis ficam fora do versionamento.

---

<p align="center">
  Feito com código, café e paciência.
</p>


