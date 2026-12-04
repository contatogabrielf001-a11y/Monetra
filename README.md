# Monetra — Sistema de Gestão Financeira Pessoal

Aplicação web de gestão financeira pessoal desenvolvida com Java 21, Spring Boot, MySQL, HTML, CSS e JavaScript.

O Monetra permite controlar receitas, despesas, categorias e orçamentos, além de acompanhar relatórios financeiros por meio de uma interface web integrada a uma API REST.

## Sobre o projeto

O Monetra é um projeto pessoal desenvolvido para aplicar conhecimentos de desenvolvimento backend e frontend, arquitetura em camadas, persistência de dados, autenticação e segurança de APIs REST.

A aplicação possui uma interface web para interação com as funcionalidades financeiras e um backend responsável pelas regras de negócio, autenticação e comunicação com o banco de dados.

## Funcionalidades

### Autenticação e segurança
- Cadastro de usuários.
- Login com e-mail e senha.
- Autenticação utilizando JWT.
- Criptografia de senhas com BCrypt.
- Controle de acesso por perfil: USER e ADMIN.
- Proteção de endpoints com Spring Security.
- Isolamento dos dados financeiros por usuário.

### Dashboard
- Visualização do resumo financeiro.
- Acompanhamento de receitas e despesas.
- Consulta do saldo financeiro.
- Gráficos para acompanhamento das movimentações.

### Categorias
- Consulta de categorias.
- Busca por ID.
- Cadastro, atualização e exclusão.
- Controle administrativo das operações de escrita.

### Transações financeiras
- Cadastro de receitas e despesas.
- Consulta de transações.
- Busca por ID.
- Atualização e exclusão de registros.
- Filtros por tipo, categoria e período.
- Histórico de movimentações financeiras.
- Controle de acesso aos registros de cada usuário.

### Orçamentos
- Cadastro de orçamentos por categoria.
- Definição de limites financeiros.
- Organização por mês e ano.
- Consulta, atualização e exclusão de orçamentos.
- Resumo de orçamentos por mês e ano.
- Acompanhamento dos valores utilizados e disponíveis.
- Controle de acesso aos registros de cada usuário.

### Relatórios
- Relatórios financeiros mensais.
- Resumo de receitas, despesas e saldo.
- Relatórios por categoria.
- Comparação entre dois períodos.
- Exportação de relatórios em arquivo CSV.

### Tratamento de erros e validações
- Validação de dados de entrada.
- Tratamento global de exceções.
- Respostas HTTP apropriadas.
- Mensagens de erro padronizadas.
- Ocultação de informações internas da aplicação.

## Interface da aplicação

O frontend foi desenvolvido com HTML, CSS e JavaScript, integrado aos endpoints da API REST.

A aplicação disponibiliza as seguintes páginas:
- Login.
- Dashboard.
- Transações.
- Categorias.
- Orçamentos.
- Relatórios.

## Tecnologias utilizadas

### Backend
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

### Frontend
- HTML5
- CSS3
- JavaScript

### Ferramentas
- Git
- GitHub
- Visual Studio Code
- MySQL

## Arquitetura do projeto

O backend utiliza uma organização em camadas:

- **config:** configurações de segurança e autenticação.
- **controller:** endpoints da API REST.
- **dto:** objetos de transferência de dados.
- **exception:** tratamento de exceções.
- **model:** modelos da aplicação.
- **repository:** acesso e persistência de dados.
- **service:** regras de negócio e processamento.

O frontend está organizado em arquivos HTML, CSS e JavaScript dentro de `src/main/resources/static`.

## Requisitos para execução

- Java 21 ou superior.
- MySQL.
- Git.
- Maven ou Maven Wrapper incluído no projeto.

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

**Interface web:**

```text
http://localhost:8080/login.html
```

**Endereço base da API:**

```text
http://localhost:8080
```

## Principais endpoints

### Usuários e autenticação

| Método | Endpoint | Descrição |
|---|---|---|
| POST | `/usuarios` | Cadastro de usuário |
| GET | `/usuarios` | Listagem administrativa |
| POST | `/auth/login` | Autenticação e geração de token JWT |

### Categorias

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/categorias` | Lista categorias |
| GET | `/categorias/{id}` | Busca categoria por ID |
| POST | `/categorias` | Cadastra categoria |
| PUT | `/categorias/{id}` | Atualiza categoria |
| DELETE | `/categorias/{id}` | Exclui categoria |

### Transações

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/transacoes` | Lista transações |
| GET | `/transacoes/{id}` | Busca transação por ID |
| POST | `/transacoes` | Cadastra transação |
| PUT | `/transacoes/{id}` | Atualiza transação |
| DELETE | `/transacoes/{id}` | Exclui transação |

Filtros disponíveis:
- `tipo`
- `categoriaId`
- `dataInicial`
- `dataFinal`

Exemplo:

```text
/transacoes?tipo=despesa&categoriaId=10&dataInicial=2026-11-01&dataFinal=2026-11-30
```

### Orçamentos

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/orcamentos` | Lista orçamentos |
| GET | `/orcamentos/{id}` | Busca orçamento por ID |
| POST | `/orcamentos` | Cadastra orçamento |
| PUT | `/orcamentos/{id}` | Atualiza orçamento |
| DELETE | `/orcamentos/{id}` | Exclui orçamento |
| GET | `/orcamentos/resumo?mes=11&ano=2026` | Consulta resumo mensal |

### Relatórios

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/relatorios/mensal?mes=11&ano=2026` | Relatório financeiro mensal |
| GET | `/relatorios/categorias?mes=11&ano=2026` | Relatório por categoria |
| GET | `/relatorios/comparativo?mes1=10&ano1=2026&mes2=11&ano2=2026` | Comparação entre períodos |
| GET | `/relatorios/exportar?mes=11&ano=2026` | Exportação de relatório CSV |

## Autenticação

As rotas protegidas exigem um token JWT no cabeçalho da requisição:

```http
Authorization: Bearer SEU_TOKEN_JWT
```

O cadastro de usuários e o login são endpoints públicos. As demais operações seguem as regras de autenticação e autorização configuradas no Spring Security.

## Testes

Para executar os testes automatizados:

```powershell
.\mvnw.cmd clean test
```

## Objetivo do projeto

O Monetra faz parte do meu portfólio de desenvolvimento de software e representa a aplicação prática de conhecimentos em Java, Spring Boot, APIs REST, bancos de dados relacionais, autenticação, segurança, JavaScript e desenvolvimento de interfaces web.

## Autor

**Gabriel Farias da Silva**

GitHub: [contatogabrielf001-a11y](https://github.com/contatogabrielf001-a11y)

Repositório: [Monetra](https://github.com/contatogabrielf001-a11y/Monetra)