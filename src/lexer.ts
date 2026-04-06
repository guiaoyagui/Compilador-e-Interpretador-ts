import { Token, TokenType } from "./token";

export class Lexer {
  private source: string;
  private currentPos: number = 0;
  private line: number = 1;
  private column: number = 1;

  constructor(source: string) {
    this.source = source;
  }

  // Retorna o caractere atual sem avançar
  private peek(): string {
    if (this.currentPos >= this.source.length) return "\0";
    return this.source[this.currentPos];
  }

  // Avança para o próximo caractere
  private advance(): string {
    const char = this.peek();
    this.currentPos++;
    this.column++;
    return char;
  }

  // Pula espaços em branco e comentários
  private skipWhitespaceAndComments(): void {
    while (true) {
      const char = this.peek();
      if (char === " " || char === "\t" || char === "\r") {
        this.advance();
      } else if (char === "\n") {
        this.advance();
        this.line++;
        this.column = 1;
      } else if (char === "~" && this.source[this.currentPos + 1] === "~") {
        // Ignora comentário de linha (~~)
        while (this.peek() !== "\n" && this.peek() !== "\0") {
          this.advance();
        }
      } else {
        break;
      }
    }
  }

  // Função principal que o Parser vai chamar para pegar o próximo token
  public nextToken(): Token {
    this.skipWhitespaceAndComments();

    if (this.currentPos >= this.source.length) {
      return {
        type: "EOF",
        lexeme: "EOF",
        line: this.line,
        column: this.column,
      };
    }

    const startColumn = this.column;
    const char = this.peek();

    // 1. Identificadores e Palavras-chave (Letras)
    if (/[a-zA-Z]/.test(char)) {
      let lexeme = "";
      while (/[a-zA-Z0-9]/.test(this.peek())) {
        lexeme += this.advance();
      }

      // Verifica se é palavra-chave ou apenas um ID (variável)
      let type: TokenType = "ID";
      if (lexeme === "cria") type = "KW_CRIA";
      else if (lexeme === "se") type = "KW_SE";
      else if (lexeme === "senao") type = "KW_SENAO";
      else if (lexeme === "exibe") type = "KW_EXIBE";
      else if (lexeme === "E") type = "OP_E";
      else if (lexeme === "OU") type = "OP_OU";
      else if (lexeme === "NAO") type = "OP_NAO";

      return { type, lexeme, line: this.line, column: startColumn };
    }

    // 2. Números
    if (/[0-9]/.test(char)) {
      let lexeme = "";
      while (/[0-9]/.test(this.peek())) {
        lexeme += this.advance();
      }
      // Trata números decimais
      if (this.peek() === ".") {
        lexeme += this.advance();
        while (/[0-9]/.test(this.peek())) {
          lexeme += this.advance();
        }
      }
      return { type: "NUM", lexeme, line: this.line, column: startColumn };
    }

    // 3. Operadores com 2 caracteres (==, !=, <=, >=)
    if (char === "=" && this.source[this.currentPos + 1] === "=") {
      this.advance();
      this.advance();
      return {
        type: "OP_IGUAL",
        lexeme: "==",
        line: this.line,
        column: startColumn,
      };
    }
    if (char === "!" && this.source[this.currentPos + 1] === "=") {
      this.advance();
      this.advance();
      return {
        type: "OP_DIFERENTE",
        lexeme: "!=",
        line: this.line,
        column: startColumn,
      };
    }
    if (char === "<" && this.source[this.currentPos + 1] === "=") {
      this.advance();
      this.advance();
      return {
        type: "OP_MENOR_IGUAL",
        lexeme: "<=",
        line: this.line,
        column: startColumn,
      };
    }
    if (char === ">" && this.source[this.currentPos + 1] === "=") {
      this.advance();
      this.advance();
      return {
        type: "OP_MAIOR_IGUAL",
        lexeme: ">=",
        line: this.line,
        column: startColumn,
      };
    }

    // 4. Operadores e Delimitadores Simples de 1 caractere
    this.advance(); // Avança o caractere atual
    switch (char) {
      case "+":
        return {
          type: "OP_SOMA",
          lexeme: "+",
          line: this.line,
          column: startColumn,
        };
      case "-":
        return {
          type: "OP_SUB",
          lexeme: "-",
          line: this.line,
          column: startColumn,
        };
      case "*":
        return {
          type: "OP_MULT",
          lexeme: "*",
          line: this.line,
          column: startColumn,
        };
      case "/":
        return {
          type: "OP_DIV",
          lexeme: "/",
          line: this.line,
          column: startColumn,
        };
      case "%":
        return {
          type: "OP_MOD",
          lexeme: "%",
          line: this.line,
          column: startColumn,
        };
      case "=":
        return {
          type: "OP_ATRIB",
          lexeme: "=",
          line: this.line,
          column: startColumn,
        };
      case "<":
        return {
          type: "OP_MENOR",
          lexeme: "<",
          line: this.line,
          column: startColumn,
        };
      case ">":
        return {
          type: "OP_MAIOR",
          lexeme: ">",
          line: this.line,
          column: startColumn,
        };
      case ".":
        return {
          type: "DELIM_STAT",
          lexeme: ".",
          line: this.line,
          column: startColumn,
        };
      case "[":
        return {
          type: "ABRE_BLOCO",
          lexeme: "[",
          line: this.line,
          column: startColumn,
        };
      case "]":
        return {
          type: "FECHA_BLOCO",
          lexeme: "]",
          line: this.line,
          column: startColumn,
        };
      case "(":
        return {
          type: "ABRE_PAR",
          lexeme: "(",
          line: this.line,
          column: startColumn,
        };
      case ")":
        return {
          type: "FECHA_PAR",
          lexeme: ")",
          line: this.line,
          column: startColumn,
        };
      default:
        // Erro Léxico
        throw new Error(
          `Erro Léxico: Caractere inesperado '${char}' na linha ${this.line}, coluna ${startColumn}`,
        );
    }
  }
}
