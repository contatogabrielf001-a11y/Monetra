
# Monetra — API de Gestão Financeira Pessoal

API REST desenvolvida em Java 21 e Spring Boot para gerenciamento de finanças pessoais, permitindo controlar receitas, despesas, categorias, orçamentos e relatórios financeiros.

## Sobre o projeto

O Monetra é um projeto pessoal desenvolvido com o objetivo de aplicar conceitos de desenvolvimento backend, arquitetura em camadas, persistência de dados, autenticação e segurança de APIs REST.

A aplicação permite que diferentes usuários gerenciem suas próprias informações financeiras, mantendo o isolamento dos dados e o controle de acesso por perfil.

## Funcionalidades

### Autenticação e segurança

- Cadastro de usuários.
- Login com e-mail e senha.
- Autenticação utilizando JWT.
- Criptografia de senhas com BCrypt.
- Controle de acesso por perfil: USER e ADMIN.
- Proteção de endpoints com Spring Security.
- Isolamento dos dados financeiros por usuário.

### Categorias

- Consulta de categorias.
- Cadastro de categorias.
- Atualização de categorias.
- Exclusão de categorias.
- Controle administrativo das operações.

### Transações financeiras

- Cadastro de receitas e despesas.
- Consulta de transações.
- Atualização e exclusão de registros.
- Filtros por tipo, categoria e período.
- Histórico de movimentações financeiras.
- Controle de acesso aos registros de cada usuário.

### Orçamentos

- Cadastro de orçamentos por categoria.
- Definição de limites financeiros.
- Organização por mês e ano.
- Consulta e atualização de orçamentos.
- Resumos de orçamentos por usuário.

### Relatórios

- Relatórios financeiros mensais.
- Resumo de receitas, despesas e saldo.
- Relatórios de despesas por categoria.
- Comparação entre períodos.
- Exportação de relatórios em CSV.

### Tratamento de erros e validações

- Validação de dados de entrada.
- Tratamento global de exceções.
- Respostas HTTP apropriadas.
- Mensagens de erro padronizadas.
- Ocultação de informações internas da aplicação.

## Tecnologias utilizadas

- Java 21
- Spring Boot 4.1.2
- Spring Web MVC
- Spring Security
- Spring Data JDBC
- Spring Validation
- MySQL
- JWT (JSON Web Token)
- BCrypt
- Maven

## Arquitetura do projeto

O projeto utiliza uma organização em camadas:

- **config:** configurações de segurança e autenticação.
- **controller:** endpoints da API REST.
- **dto:** objetos de transferência de dados.
- **exception:** tratamento de exceções.
- **model:** entidades da aplicação.
- **repository:** acesso e persistência de dados.
- **service:** regras de negócio e processamento.

## Requisitos para execução

- Java 21 ou superior.
- MySQL.
- Git.
- Maven (ou Maven Wrapper incluído no projeto).

## Configuração do ambiente

Clone o repositório:

```bash
git clone https://github.com/contatogabrielf001-a11y/Monetra.git
```

Entre na pasta:

```bash
cd Monetra
```

Crie o banco de dados MySQL:

```sql
CREATE DATABASE monetra;
```

Configure as seguintes variáveis de ambiente:

| Variável | Descrição |
|---|---|
| `DB_USER` | Usuário do MySQL |
| `DB_PASSWORD` | Senha do MySQL |
| `JWT_SECRET` | Chave secreta Base64 para assinatura dos tokens JWT |

Não compartilhe nem publique suas credenciais ou chaves secretas.

## Executando a aplicação

No Windows, execute:

```powershell
.\mvnw.cmd spring-boot:run
```

A aplicação utiliza a porta 8080 por padrão.

Endereço base:

```text
http://localhost:8080
```

## Principais endpoints

| Método | Endpoint | Descrição |
|---|---|---|
| POST | `/usuarios` | Cadastro de usuário |
| POST | `/auth/login` | Autenticação |
| GET | `/usuarios` | Listagem administrativa |
| GET | `/categorias` | Consulta de categorias |
| POST | `/categorias` | Cadastro de categoria |
| PUT | `/categorias/{id}` | Atualização de categoria |
| DELETE | `/categorias/{id}` | Exclusão de categoria |
| GET | `/transacoes` | Consulta de transações |
| POST | `/transacoes` | Cadastro de transação |
| PUT | `/transacoes/{id}` | Atualização de transação |
| DELETE | `/transacoes/{id}` | Exclusão de transação |
| GET | `/orcamentos` | Consulta de orçamentos |
| POST | `/orcamentos` | Cadastro de orçamento |
| PUT | `/orcamentos/{id}` | Atualização de orçamento |
| DELETE | `/orcamentos/{id}` | Exclusão de orçamento |
| GET | `/relatorios/mensal` | Relatório mensal |
| GET | `/relatorios/categorias` | Relatório por categoria |
| GET | `/relatorios/comparativo` | Comparação entre períodos |
| GET | `/relatorios/exportar` | Exportação CSV |

As rotas protegidas exigem autenticação por meio do cabeçalho:

```http
Authorization: Bearer SEU_TOKEN_JWT
```

## Testes

Para executar os testes automatizados:

```powershell
.\mvnw.cmd clean test
```

## Objetivo do projeto

Este projeto faz parte do meu portfólio de desenvolvimento backend e representa a aplicação prática de conhecimentos em Java, Spring Boot, APIs REST, bancos de dados relacionais, autenticação e segurança.

## Autor

**Gabriel Farias da Silva**

GitHub: [contatogabrielf001-a11y](https://github.com/contatogabrielf001-a11y)
