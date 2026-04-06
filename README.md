# Compilador / Interpretador da Linguagem "Simples"

Este projeto implementa o front-end de um compilador (Lexer e Parser gerando AST) e um Interpretador tree-walk para a linguagem original "Simples". Desenvolvido em TypeScript.

## Pré-requisitos
* Node.js instalado na máquina.

## Como preparar o ambiente (Build)
Abra o terminal na pasta do projeto e instale as dependências:
\`\`\`bash
npm install
\`\`\`

## Como executar o programa-exemplo
Utilizamos o `ts-node` para compilar e executar em tempo real com um único comando. Para rodar o arquivo de demonstração principal, execute:

\`\`\`bash
npx ts-node index.ts demo.simp
\`\`\`

## Executando os arquivos de teste
O projeto acompanha arquivos de teste que cobrem as exigências técnicas (entradas válidas e recuperação de erro).

Para rodar os testes, utilize a mesma estrutura de comando:
\`\`\`bash
npx ts-node index.ts <nome_do_arquivo>
\`\`\`