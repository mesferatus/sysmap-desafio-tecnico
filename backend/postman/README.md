# Postman - Bootcamp Sysmap 2026

Coleção Postman para validar a API local com um fluxo completo de uso.

## Arquivos

- `bootcamp-sysmap.postman_collection.json`: coleção com os fluxos principais da API.
- `bootcamp-sysmap.postman_environment.json`: environment local com `baseUrl`, `token` e `participantToken`.
- `assets/test-image.png`: imagem PNG pequena usada nos testes multipart.

## Como usar

1. Importe a coleção no Postman.
2. Importe o environment.
3. Selecione o environment `Bootcamp Sysmap Local`.
4. Rode a coleção com a API ligada em `http://localhost:8080`.

## O que a coleção testa

A coleção cria usuários únicos a cada execução, salva os tokens automaticamente e valida cadastro, login, preferências, avatar, listagem de atividades, inscrição, check-in, XP, criação de atividade com imagem, aprovação, conclusão e exclusão.

Ela funciona como uma trilha de QA manual e automatizável: dá para usar no Postman pela interface ou rodar com Newman pela linha de comando.
