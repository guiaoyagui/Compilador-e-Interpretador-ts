import { Token } from "./token";

// Interface base que garante que todo nó tenha um "tipo" para facilitar o debug
export interface ASTNode {
  tipoNode: string;
}

// ==========================================
// 1. EXPRESSÕES (Coisas que geram um valor)
// ==========================================
export interface Expressao extends ASTNode {}

export class NumLiteral implements Expressao {
  tipoNode = "NumLiteral";
  constructor(
    public token: Token,
    public valor: number,
  ) {}
}

export class Identificador implements Expressao {
  tipoNode = "Identificador";
  constructor(
    public token: Token,
    public nome: string,
  ) {}
}

// Serve para +, -, *, /, ==, !=, E, OU, etc.
export class OperacaoBinaria implements Expressao {
  tipoNode = "OperacaoBinaria";
  constructor(
    public esquerda: Expressao,
    public operador: Token,
    public direita: Expressao,
  ) {}
}

// Serve para NAO, ou para números negativos (ex: -5)
export class OperacaoUnaria implements Expressao {
  tipoNode = "OperacaoUnaria";
  constructor(
    public operador: Token,
    public operando: Expressao,
  ) {}
}

// ==========================================
// 2. COMANDOS (Coisas que executam uma ação)
// ==========================================
export interface Comando extends ASTNode {}

export class Declaracao implements Comando {
  tipoNode = "Declaracao";
  // ex: cria x = 10 .
  constructor(
    public nome: Token,
    public valor: Expressao,
  ) {}
}

export class Atribuicao implements Comando {
  tipoNode = "Atribuicao";
  // ex: x = 20 .
  constructor(
    public nome: Token,
    public valor: Expressao,
  ) {}
}

export class Exibicao implements Comando {
  tipoNode = "Exibicao";
  // ex: exibe(x) .
  constructor(public expressao: Expressao) {}
}

export class Condicional implements Comando {
  tipoNode = "Condicional";
  // ex: se x > 0 [ ... ] senao [ ... ]
  constructor(
    public condicao: Expressao,
    public blocoVerdadeiro: Comando[],
    public blocoFalso: Comando[] | null, // null se não existir o 'senao'
  ) {}
}

// ==========================================
// 3. RAIZ DA ÁRVORE
// ==========================================
export class Programa implements ASTNode {
  tipoNode = "Programa";
  // Um programa é simplesmente uma lista de comandos
  constructor(public comandos: Comando[]) {}
}
