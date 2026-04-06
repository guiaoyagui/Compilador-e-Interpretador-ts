export type TokenType =
  // Palavras-chave
  | "KW_CRIA" | "KW_SE" | "KW_SENAO" | "KW_EXIBE"
  // Operadores Lógicos e Relacionais
  | "OP_E" | "OP_OU" | "OP_NAO"
  | "OP_IGUAL" | "OP_DIFERENTE" | "OP_MENOR" | "OP_MENOR_IGUAL" | "OP_MAIOR" | "OP_MAIOR_IGUAL"
  // Operadores Aritméticos e Atribuição
  | "OP_SOMA" | "OP_SUB" | "OP_MULT" | "OP_DIV" | "OP_MOD" | "OP_ATRIB"
  // Delimitadores
  | "DELIM_STAT" | "ABRE_BLOCO" | "FECHA_BLOCO" | "ABRE_PAR" | "FECHA_PAR"
  // Tipos Primitivos
  | "ID" | "NUM"
  // Fim de Arquivo
  | "EOF";

export interface Token {
  type: TokenType;
  lexeme: string;
  line: number;
  column: number;
}