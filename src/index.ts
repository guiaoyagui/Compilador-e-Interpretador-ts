import { readFileSync } from "fs";
import { Lexer } from "./lexer";
import { Parser } from "./parser";
import { Interpreter } from "./interpreter";

// ==========================================
// PALETA DE CORES DO TERMINAL (ANSI CODES)
// ==========================================
const reset = "\x1b[0m";
const verde = "\x1b[32m";
const amarelo = "\x1b[33m";
const ciano = "\x1b[36m";
const azul = "\x1b[34m";
const vermelho = "\x1b[31m";
const negrito = "\x1b[1m";

const args = process.argv.slice(2);

if (args.length === 0) {
  console.error(`${vermelho}${negrito}❌ Erro: Nenhum arquivo informado.${reset}`);
  console.log(`Uso correto: npx ts-node src/index.ts <arquivo.simp>`);
  process.exit(1);
}

const caminhoArquivo = args[0];

// Cabeçalho Bonitão
console.log(`${ciano}${negrito}========================================${reset}`);
console.log(`${ciano}${negrito}     COMPILADOR do GUI🤓☝️${reset}`);
console.log(`${ciano}${negrito}========================================\n${reset}`);

try {
  // ETAPA 1: LEITURA
  console.log(`${amarelo}[1/4] Lendo arquivo de código-fonte...${reset}`);
  const codigoFonte = readFileSync(caminhoArquivo, "utf-8");
  console.log(`${verde}✔️  Arquivo '${caminhoArquivo}' carregado.\n${reset}`);

  // ETAPA 2: LEXER
  console.log(`${amarelo}[2/4] Executando Analisador Léxico (Lexer)...${reset}`);
  const lexer = new Lexer(codigoFonte);
  console.log(`${verde}✔️  Tokens identificados e mapeados.\n${reset}`);

  // ETAPA 3: PARSER
  console.log(`${amarelo}[3/4] Executando Analisador Sintático (Parser)...${reset}`);
  const parser = new Parser(lexer);
  const ast = parser.parse();
  console.log(`${verde}✔️  Árvore Sintática Abstrata (AST) construída.\n${reset}`);

  // ETAPA 4: INTERPRETADOR
  console.log(`${amarelo}[4/4] Iniciando Execução do Programa:${reset}`);
  console.log(`${azul}----------------------------------------${reset}`);
  
  // Aqui é onde os resultados dos comandos "exibe()" vão aparecer
  const interpretador = new Interpreter();
  interpretador.interpretar(ast);
  
  console.log(`${azul}----------------------------------------${reset}`);
  console.log(`${verde}${negrito}✨ Execução finalizada com sucesso!${reset}\n`);
  
} catch (erro: any) {
  console.log(`${azul}----------------------------------------${reset}`);
  console.error(`\n${vermelho}${negrito}🚨 Erro Fatal interrompeu o processo:${reset}`);
  console.error(`${vermelho}${erro.message}${reset}\n`);
}