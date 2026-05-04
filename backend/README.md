<h1 align="center">
  ☾ Bootcamp Sysmap 2026 — Back-end ☽
</h1>

<p align="center">
  API REST desenvolvida para o desafio técnico do módulo back-end do Bootcamp Fullstack 2026-1 da Sysmap Solutions.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Java-25-111111?style=flat-square&logo=openjdk"/>
  <img src="https://img.shields.io/badge/Spring_Boot-4.0.6-2f4f2f?style=flat-square&logo=springboot"/>
  <img src="https://img.shields.io/badge/Gradle-9.3.1-222244?style=flat-square&logo=gradle"/>
  <img src="https://img.shields.io/badge/PostgreSQL-16-1f2a44?style=flat-square&logo=postgresql"/>
  <img src="https://img.shields.io/badge/Docker-ready-252525?style=flat-square&logo=docker"/>
</p>

---

## ✦ Sumário

- [Sobre o Projeto](#-sobre-o-projeto)
- [Tecnologias](#-tecnologias)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Pré-requisitos](#-pré-requisitos)
- [Como Rodar com Docker](#-como-rodar-com-docker)
- [Como Rodar pelo IntelliJ](#-como-rodar-pelo-intellij)
- [Swagger](#-swagger)
- [Postman](#-postman)
- [Banco de Dados](#-banco-de-dados)
- [LocalStack S3](#-localstack-s3)
- [Variáveis de Ambiente](#-variáveis-de-ambiente)
- [Fluxo Principal para Testar no Swagger](#-fluxo-principal-para-testar-no-swagger)
- [Atividades Pré-cadastradas](#-atividades-pré-cadastradas)
- [Banco de Imagens Usadas](#-banco-de-imagens-usadas)
- [Sistema de XP e Conquistas](#-sistema-de-xp-e-conquistas)
- [Endpoints](#-endpoints)
- [Testes Automatizados](#-testes-automatizados)
- [Decisões e Desafios](#-decisões-e-desafios)

---
## ✦ Sobre o Projeto

Este projeto implementa uma API REST para uma plataforma de atividades. Usuários podem criar conta, autenticar com JWT, definir preferências, listar atividades, criar eventos, inscrever-se, aprovar participantes, fazer check-in com código de confirmação, ganhar XP, subir de nível e receber conquistas.

A aplicação foi construída com foco nos requisitos pedidos pela Sysmap e conferida com o Swagger de referência:

```text
https://apibootcamp2026.sysmap.com.br/swagger-ui/index.html
```

---

## ✦ Tecnologias

| Tecnologia | Uso no projeto |
|---|---|
| Java 25 | Linguagem principal |
| Spring Boot 4.0.6 | Base da aplicação |
| Gradle 9.3.1 | Build, tasks e wrapper do projeto |
| Spring Web MVC | API REST |
| Spring Security | Autenticação e proteção das rotas |
| JJWT 0.12.6 | Geração e validação de tokens JWT |
| Spring Data JPA | Persistência |
| Hibernate | ORM |
| PostgreSQL 16 | Banco de dados principal |
| Liquibase | Versionamento do schema |
| LocalStack S3 | Armazenamento local de imagens |
| Springdoc OpenAPI | Swagger UI |
| MapStruct | Mapeamento entre entidades e DTOs |
| JUnit 5 + Mockito | Testes automatizados |
| Docker Compose | Ambiente local completo |

---

## ✦ Estrutura do Projeto

```text
backend/                                      # raiz do projeto back-end no GitHub
├── src/                                      # código-fonte e testes
│   ├── main/                                 # aplicação principal
│   │   ├── java/br/com/sysmap/api/           # pacote base da API Spring Boot
│   │   │   ├── BootcampApplication.java      # classe main para iniciar o projeto
│   │   │   ├── config/                       # configurações de segurança, Swagger, JWT e S3
│   │   │   ├── controller/                   # endpoints REST
│   │   │   ├── dto/                          # objetos de entrada e saída da API
│   │   │   ├── entity/                       # entidades JPA do banco
│   │   │   ├── exception/                    # exceções e tratamento global de erros
│   │   │   ├── mapper/                       # conversões com MapStruct
│   │   │   ├── repository/                   # interfaces Spring Data JPA
│   │   │   ├── security/                     # filtro JWT e autenticação
│   │   │   ├── service/                      # regras de negócio
│   │   │   └── util/                         # utilitários do projeto
│   │   └── resources/                        # configurações e arquivos da aplicação
│   │       ├── application.properties        # porta, banco, Liquibase, JWT e LocalStack
│   │       ├── db/changelog/                 # migrations e seeds do Liquibase
│   │       └── openapi/sysmap-official-openapi.json # contrato OpenAPI espelhado
│   └── test/                                 # testes automatizados
│       └── java/br/com/sysmap/api/           # pacote dos testes
│           ├── controller/                   # testes dos controllers
│           └── service/                      # testes das regras de negócio
├── build.gradle.kts                          # dependências e build Gradle
├── settings.gradle.kts                       # nome do projeto Gradle
├── .gitattributes                            # padronização de quebras de linha no Git
├── .gitignore                                # arquivos locais ignorados
├── colecao.json                              # coleção Postman na raiz, no estilo da aula
├── postman/                                  # coleção, ambiente e imagem para testes Postman
├── swagger/                                  # cópia local da documentação OpenAPI
├── Dockerfile                                # imagem Docker da aplicação
├── docker-compose.yml                        # PostgreSQL, LocalStack e API
├── gradlew                                   # Gradle Wrapper para Linux/macOS
├── gradlew.bat                               # Gradle Wrapper para Windows
└── README.md                                 # documentação do projeto
```

O grupo Gradle do projeto é:

```kotlin
group = "br.com.sysmap"
```

O pacote base da aplicação Spring Boot é:

```text
br.com.sysmap.api
```

---

## ✦ Pré-requisitos

Para rodar com Docker:

- Docker Desktop
- Docker Compose

Para rodar localmente pelo IntelliJ:

- Java 25
- Gradle ou Gradle Wrapper
- Docker Desktop para subir PostgreSQL e LocalStack

---

## ✦ Como Rodar com Docker

Na raiz do projeto:

```bash
docker compose up --build -d
```

Serviços iniciados:

| Serviço | Porta | Descrição |
|---|---:|---|
| API Spring Boot | `8080` | Back-end da aplicação |
| PostgreSQL | `5432` | Banco de dados |
| LocalStack | `4566` | S3 local para imagens |

Para ver os containers:

```bash
docker compose ps
```

Para acompanhar logs da API:

```bash
docker compose logs -f app
```

Para parar:

```bash
docker compose down
```

---

## ✦ Como Rodar pelo IntelliJ

1. Abra esta pasta no IntelliJ:

```text
bootcamp-backend
```

2. Suba apenas PostgreSQL e LocalStack:

```bash
docker compose up postgres localstack -d
```

3. Rode a classe principal:

```text
src/main/java/br/com/sysmap/api/BootcampApplication.java
```

4. A API ficará disponível em:

```text
http://localhost:8080
```

---

## ✦ Swagger

Swagger local:

```text
http://localhost:8080/swagger-ui/index.html
```

OpenAPI JSON local:

```text
http://localhost:8080/v3/api-docs
```

A cópia espelhada do Swagger também está salva na pasta:

```text
swagger/openapi.json
```

---

## ✦ Postman

O projeto também possui uma coleção Postman pronta para importar e testar a API local:

```text
postman/bootcamp-sysmap.postman_collection.json
```

Também há uma cópia na raiz, no estilo usado em aula:

```text
colecao.json
```

Environment local:

```text
postman/bootcamp-sysmap.postman_environment.json
```

A coleção cria usuários únicos a cada execução, salva os tokens automaticamente e testa cadastro, login, preferências, avatar, listagem de atividades, inscrição, check-in, XP, criação de atividade com imagem, aprovação, conclusão e exclusão.

Para executar pela linha de comando com Newman:

```bash
npx newman run postman/bootcamp-sysmap.postman_collection.json -e postman/bootcamp-sysmap.postman_environment.json --working-dir postman
```

---

## ✦ Banco de Dados

| Campo | Valor |
|---|---|
| Host | `localhost` |
| Porta | `5432` |
| Database | `bootcamp` |
| Usuário | `postgres` |
| Senha | `postgres` |

URL JDBC local:

```text
jdbc:postgresql://localhost:5432/bootcamp
```

O schema é gerenciado por Liquibase. A aplicação usa:

```properties
spring.jpa.hibernate.ddl-auto=validate
```

---

## ✦ LocalStack S3

Endpoint local:

```text
http://localhost:4566
```

Buckets usados:

| Bucket | Uso |
|---|---|
| `user-avatars` | Fotos de perfil |
| `activity-images` | Imagens das atividades |

A aplicação cria os buckets automaticamente ao iniciar.

---

## ✦ Variáveis de Ambiente

| Variável | Valor padrão | Descrição |
|---|---|---|
| `SPRING_DATASOURCE_URL` | `jdbc:postgresql://localhost:5432/bootcamp` | URL do banco |
| `SPRING_DATASOURCE_USERNAME` | `postgres` | Usuário do banco |
| `SPRING_DATASOURCE_PASSWORD` | `postgres` | Senha do banco |
| `LOCALSTACK_ENDPOINT` | `http://localhost:4566` | Endpoint do LocalStack |
| `AWS_REGION` | `us-east-1` | Região fake/local |
| `JWT_SECRET` | `SysmapBootcamp2026SuperSecretKeyForJWT512BitsLong!!Enough` | Chave JWT |
| `JWT_EXPIRATION` | `86400000` | Expiração em ms |

No Docker Compose, a API usa:

```text
SPRING_DATASOURCE_URL=jdbc:postgresql://postgres:5432/bootcamp
SPRING_DATASOURCE_USERNAME=postgres
SPRING_DATASOURCE_PASSWORD=postgres
LOCALSTACK_ENDPOINT=http://localstack:4566
```

---

## ✦ Fluxo Principal para Testar no Swagger

### 1. Criar usuário

`POST /auth/register`

```json
{
  "name": "Joao Teste",
  "email": "joao.teste@email.com",
  "cpf": "12345678901",
  "password": "123456"
}
```

### 2. Fazer login

`POST /auth/sign-in`

```json
{
  "email": "joao.teste@email.com",
  "password": "123456"
}
```

Copie o campo `token`.

### 3. Autorizar

Clique em `Authorize` no Swagger e cole apenas o token, ou cole com `Bearer` caso o Swagger não adicione automaticamente.

### 4. Listar atividades

`GET /activities`

Parâmetros:

```text
page=1
pageSize=10
orderBy=createdAt
order=desc
```

### 5. Inscrever-se

`POST /activities/{id}/subscribe`

Exemplo de atividade:

```text
10000000-0000-4000-8000-000000000001
```

### 6. Fazer check-in

`PUT /activities/{id}/check-in`

```json
{
  "confirmationCode": "FUT123"
}
```

### 7. Conferir XP

`GET /user`

Após o primeiro check-in, o usuário deve receber:

```text
50 XP
```

---

## ✦ Atividades Pré-cadastradas

| Atividade | ID | Código |
|---|---|---|
| Esporte: Futebol | `10000000-0000-4000-8000-000000000001` | `FUT123` |
| Esporte: Corrida | `10000000-0000-4000-8000-000000000002` | `RUN5K` |
| Esporte: Basquete | `10000000-0000-4000-8000-000000000003` | `BASK26` |
| Esporte: Volei | `10000000-0000-4000-8000-000000000004` | `VOLEI6` |
| Esporte: Trilha | `10000000-0000-4000-8000-000000000005` | `TRILHA` |
| Tecnologia: Workshop Java | `10000000-0000-4000-8000-000000000006` | `TECH26` |
| Tecnologia: Hackathon | `10000000-0000-4000-8000-000000000007` | `HACK26` |
| Arte: Oficina de Pintura | `10000000-0000-4000-8000-000000000008` | `PINT26` |
| Arte: Exposicao Urbana | `10000000-0000-4000-8000-000000000009` | `ARTE26` |
| Gastronomia: Aula de Culinaria | `10000000-0000-4000-8000-000000000010` | `FOOD26` |
| Gastronomia: Degustacao | `10000000-0000-4000-8000-000000000011` | `GASTRO` |
| Musica: Sarau Acustico | `10000000-0000-4000-8000-000000000012` | `SARAU6` |
| Musica: Festival Indie | `10000000-0000-4000-8000-000000000013` | `MUSIC1` |

Todas possuem imagem cadastrada por URL de banco de imagem, então o retorno de `GET /activities` já vem com o campo `image` preenchido.

---

## ✦ Banco de Imagens Usadas

As imagens pré-cadastradas usam URLs públicas do Unsplash. Elas já estão gravadas nas migrations de seed e aparecem no campo `image` das atividades.

| Uso | Link da imagem |
|---|---|
| Avatar do organizador | [Abrir imagem](https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80) |
| Esporte: Futebol | [Abrir imagem](https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=1200&q=80) |
| Esporte: Corrida | [Abrir imagem](https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&w=1200&q=80) |
| Esporte: Basquete | [Abrir imagem](https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1200&q=80) |
| Esporte: Volei | [Abrir imagem](https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&w=1200&q=80) |
| Esporte: Trilha | [Abrir imagem](https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=1200&q=80) |
| Tecnologia: Workshop Java | [Abrir imagem](https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80) |
| Tecnologia: Hackathon | [Abrir imagem](https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80) |
| Arte: Oficina de Pintura | [Abrir imagem](https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=1200&q=80) |
| Arte: Exposicao Urbana | [Abrir imagem](https://images.unsplash.com/photo-1541961017774-22349e4a1262?auto=format&fit=crop&w=1200&q=80) |
| Gastronomia: Aula de Culinaria | [Abrir imagem](https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1200&q=80) |
| Gastronomia: Degustacao | [Abrir imagem](https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=80) |
| Musica: Sarau Acustico | [Abrir imagem](https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1200&q=80) |
| Musica: Festival Indie | [Abrir imagem](https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80) |

---

## ✦ Sistema de XP e Conquistas

| Ação | XP |
|---|---:|
| Participante faz check-in | `+50 XP` |
| Criador recebe por check-in de participante | `+30 XP` |
| XP para subir de nível | `500 XP` |

Fórmula de nível:

```text
level = (xp / 500) + 1
```

Conquistas implementadas:

| Critério | Nome |
|---|---|
| `FIRST_CHECKIN` | Primeiro Check-in |
| `FIRST_ACTIVITY` | Criador de Atividades |
| `FIRST_CONCLUDED` | Organizador Experiente |
| `FIRST_LEVEL_UP` | Subindo de Nível |
| `FIRST_AVATAR_CHANGE` | Foto Nova |

---

## ✦ Endpoints

| Método | Rota | Descrição | Auth |
|---|---|---|---|
| `POST` | `/auth/register` | Cadastro | Não |
| `POST` | `/auth/sign-in` | Login | Não |
| `GET` | `/user` | Dados do usuário | Sim |
| `GET` | `/user/preferences` | Interesses do usuário | Sim |
| `POST` | `/user/preferences/define` | Definir preferências | Sim |
| `PUT` | `/user/avatar` | Atualizar avatar | Sim |
| `PUT` | `/user/update` | Atualizar dados | Sim |
| `DELETE` | `/user/deactivate` | Desativar conta | Sim |
| `GET` | `/activities/types` | Tipos de atividades | Sim |
| `GET` | `/activities` | Listar atividades paginadas | Sim |
| `GET` | `/activities/all` | Listar atividades sem paginação | Sim |
| `GET` | `/activities/user/creator` | Criadas pelo usuário | Sim |
| `GET` | `/activities/user/creator/all` | Todas criadas pelo usuário | Sim |
| `GET` | `/activities/user/participant` | Inscrições do usuário | Sim |
| `GET` | `/activities/user/participant/all` | Todas as inscrições | Sim |
| `GET` | `/activities/{id}/participants` | Participantes da atividade | Sim |
| `POST` | `/activities/new` | Criar atividade | Sim |
| `POST` | `/activities/{id}/subscribe` | Inscrever-se | Sim |
| `PUT` | `/activities/{id}/update` | Atualizar atividade | Sim |
| `PUT` | `/activities/{id}/conclude` | Concluir atividade | Sim |
| `PUT` | `/activities/{id}/approve` | Aprovar participante | Sim |
| `PUT` | `/activities/{id}/check-in` | Check-in | Sim |
| `DELETE` | `/activities/{id}/unsubscribe` | Cancelar inscrição | Sim |
| `DELETE` | `/activities/{id}/delete` | Excluir atividade | Sim |
| `GET` | `/images/{fileName}` | Buscar imagem | Não |

---

## ✦ Testes Automatizados

Rodar testes:

```bash
./gradlew test
```

Em ambiente com Docker, também é possível rodar usando uma imagem Gradle:

```bash
docker run --rm -v "%cd%:/home/gradle/project" -w /home/gradle/project gradle:9.3.1-jdk25 gradle test --no-daemon
```

---

## ✦ Decisões e Desafios

Durante a construção, os maiores desafios foram alinhar o projeto com os requisitos pedidos pela Sysmap, manter compatibilidade com Spring Boot 4.0.6, configurar Liquibase sem depender de `ddl-auto=create`, e integrar LocalStack S3 para upload de imagens.

Também foi necessário cuidar da autenticação JWT em todos os endpoints protegidos, incluindo o bloqueio de contas desativadas, e validar o fluxo completo de XP: inscrição, check-in, pontuação, subida de nível e conquistas.

Outra decisão importante foi espelhar o OpenAPI oficial dentro do projeto. Isso garante que o Swagger local apresente as mesmas rotas, schemas e respostas da API de referência, mas apontando para o servidor local.

O resultado é uma API com estrutura de camadas bem definida:

```text
controller -> service -> repository -> entity
```

com DTOs, mappers, exceptions e segurança separados para manter o código organizado.

---

<p align="center">
  Feito com código, café e paciência!
</p>
