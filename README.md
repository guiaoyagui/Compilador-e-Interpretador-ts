# 🚀 SimpLang: Compilador e Interpretador Educacional

Este projeto é uma implementação de um compilador e interpretador para a linguagem **Simp**, desenvolvido como requisito para a disciplina de **Construção de Interpretadores e Compiladores**.

O sistema foi construído em **TypeScript** e utiliza uma arquitetura clássica de compiladores, incluindo análise léxica, sintática (via Descida Recursiva) e um interpretador de árvore (Tree-Walk).

## 🛠️ Tecnologias Utilizadas
* **TypeScript**: Linguagem base para tipagem estática e segurança.
* **Node.js**: Ambiente de execução.
* **ts-node**: Para execução direta dos arquivos TypeScript.

## 🏗️ Arquitetura do Projeto
1. **Lexer**: Transforma o código-fonte em uma corrente de Tokens.
2. **Parser**: Valida a gramática e constrói a **AST (Abstract Syntax Tree)**.
3. **Interpreter**: Executa a lógica da AST e gerencia a Tabela de Símbolos (memória).
4. **Panic Mode**: Sistema de recuperação de erros que permite ao parser continuar a análise após encontrar falhas sintáticas.

## 🚀 Como Executar

### Pré-requisitos
Certifique-se de ter o [Node.js](https://nodejs.org/) instalado.

### Instalação
1. Clone o repositório.
2. Instale as dependências:
   ```bash
   npm install
