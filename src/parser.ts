import { Token, TokenType } from "./token";
import { Lexer } from "./lexer";
import * as AST from "./ast";

export class Parser {
  private lexer: Lexer;
  private tokenAtual!: Token;

  constructor(lexer: Lexer) {
    this.lexer = lexer;
    this.avancar(); // Pega o primeiro token
  }

  // Pede o próximo token ao Lexer
  private avancar(): void {
    this.tokenAtual = this.lexer.nextToken();
  }

  // Verifica se o token atual é o esperado. Se for, avança. Se não, lança erro.
  private consumir(tipoEsperado: TokenType): Token {
    if (this.tokenAtual.type === tipoEsperado) {
      const tokenConsumido = this.tokenAtual;
      this.avancar();
      return tokenConsumido;
    } else {
      throw new Error(
        `Erro Sintático [Linha ${this.tokenAtual.line}, Coluna ${this.tokenAtual.column}]: Esperado '${tipoEsperado}', mas encontrou '${this.tokenAtual.lexeme}'`,
      );
    }
  }

  // ==========================================
  // ESTRATÉGIA DE RECUPERAÇÃO (PANIC MODE)
  // ==========================================
  // O professor exigiu: "reportar token/posição e continuar até próximo statement."
  private sincronizar(): void {
    this.avancar(); // Pula o token que causou o erro

    while (this.tokenAtual.type !== "EOF") {
      // Se encontrou o ponto final (nosso delimitador), o próximo token é seguro para recomeçar
      if (this.tokenAtual.type === "DELIM_STAT") {
        this.avancar();
        return;
      }
      this.avancar();
    }
  }

  // ==========================================
  // REGRAS DA GRAMÁTICA (DESCIDA RECURSIVA)
  // ==========================================

  public parse(): AST.Programa {
    const comandos: AST.Comando[] = [];

    while (this.tokenAtual.type !== "EOF") {
      try {
        comandos.push(this.comando());
      } catch (erro: any) {
        // Captura o erro, imprime a posição (exigência do professor) e entra em Panic Mode
        console.error(erro.message);
        this.sincronizar();
      }
    }
    return new AST.Programa(comandos);
  }

  private comando(): AST.Comando {
    if (this.tokenAtual.type === "KW_CRIA") return this.declaracao();
    if (this.tokenAtual.type === "KW_SE") return this.condicional();
    if (this.tokenAtual.type === "KW_EXIBE") return this.exibicao();

    // Se não for nenhuma palavra-chave de comando, assumimos que é uma atribuição (ex: x = 10 .)
    return this.atribuicao();
  }

  private declaracao(): AST.Declaracao {
    this.consumir("KW_CRIA");
    const nomeVar = this.consumir("ID");
    this.consumir("OP_ATRIB");
    const valor = this.expressao();
    this.consumir("DELIM_STAT"); // Fim do comando (.)
    return new AST.Declaracao(nomeVar, valor);
  }

  private atribuicao(): AST.Atribuicao {
    const nomeVar = this.consumir("ID");
    this.consumir("OP_ATRIB");
    const valor = this.expressao();
    this.consumir("DELIM_STAT");
    return new AST.Atribuicao(nomeVar, valor);
  }

  private exibicao(): AST.Exibicao {
    this.consumir("KW_EXIBE");
    this.consumir("ABRE_PAR");
    const exp = this.expressao();
    this.consumir("FECHA_PAR");
    this.consumir("DELIM_STAT");
    return new AST.Exibicao(exp);
  }

  private condicional(): AST.Condicional {
    this.consumir("KW_SE");
    const condicao = this.expressao();

    this.consumir("ABRE_BLOCO");
    const blocoVerdadeiro: AST.Comando[] = [];
    while (
      this.tokenAtual.type !== "FECHA_BLOCO" &&
      this.tokenAtual.type !== "EOF"
    ) {
      blocoVerdadeiro.push(this.comando());
    }
    this.consumir("FECHA_BLOCO");

    let blocoFalso: AST.Comando[] | null = null;
    if ((this.tokenAtual.type as string) === "KW_SENAO") {
      this.consumir("KW_SENAO");
      this.consumir("ABRE_BLOCO");
      blocoFalso = [];
      while (
        this.tokenAtual.type !== "FECHA_BLOCO" &&
        this.tokenAtual.type !== "EOF"
      ) {
        blocoFalso.push(this.comando());
      }
      this.consumir("FECHA_BLOCO");
    }

    // Blocos não precisam terminar com '.' na nossa especificação!
    return new AST.Condicional(condicao, blocoVerdadeiro, blocoFalso);
  }

  // ==========================================
  // RESOLUÇÃO DE EXPRESSÕES (PRECEDÊNCIA)
  // ==========================================

  private expressao(): AST.Expressao {
    return this.expLogica();
  }

  private expLogica(): AST.Expressao {
    let esquerda = this.expRelacional();
    while (
      this.tokenAtual.type === "OP_E" ||
      this.tokenAtual.type === "OP_OU"
    ) {
      const operador = this.tokenAtual;
      this.avancar();
      const direita = this.expRelacional();
      esquerda = new AST.OperacaoBinaria(esquerda, operador, direita);
    }
    return esquerda;
  }

  private expRelacional(): AST.Expressao {
    let esquerda = this.expAritmetica();
    if (
      [
        "OP_IGUAL",
        "OP_DIFERENTE",
        "OP_MENOR",
        "OP_MENOR_IGUAL",
        "OP_MAIOR",
        "OP_MAIOR_IGUAL",
      ].includes(this.tokenAtual.type)
    ) {
      const operador = this.tokenAtual;
      this.avancar();
      const direita = this.expAritmetica();
      esquerda = new AST.OperacaoBinaria(esquerda, operador, direita);
    }
    return esquerda;
  }

  private expAritmetica(): AST.Expressao {
    let esquerda = this.termo();
    while (
      this.tokenAtual.type === "OP_SOMA" ||
      this.tokenAtual.type === "OP_SUB"
    ) {
      const operador = this.tokenAtual;
      this.avancar();
      const direita = this.termo();
      esquerda = new AST.OperacaoBinaria(esquerda, operador, direita);
    }
    return esquerda;
  }

  private termo(): AST.Expressao {
    let esquerda = this.fator();
    while (
      this.tokenAtual.type === "OP_MULT" ||
      this.tokenAtual.type === "OP_DIV" ||
      this.tokenAtual.type === "OP_MOD"
    ) {
      const operador = this.tokenAtual;
      this.avancar();
      const direita = this.fator();
      esquerda = new AST.OperacaoBinaria(esquerda, operador, direita);
    }
    return esquerda;
  }

  private fator(): AST.Expressao {
    const token = this.tokenAtual;

    if (token.type === "NUM") {
      this.avancar();
      return new AST.NumLiteral(token, parseFloat(token.lexeme));
    }

    if (token.type === "ID") {
      this.avancar();
      return new AST.Identificador(token, token.lexeme);
    }

    if (token.type === "ABRE_PAR") {
      this.consumir("ABRE_PAR");
      const exp = this.expressao();
      this.consumir("FECHA_PAR");
      return exp;
    }

    if (token.type === "OP_NAO" || token.type === "OP_SUB") {
      this.avancar();
      const operando = this.fator();
      return new AST.OperacaoUnaria(token, operando);
    }

    throw new Error(
      `Erro Sintático [Linha ${token.line}, Coluna ${token.column}]: Fator inesperado '${token.lexeme}'`,
    );
  }
}
