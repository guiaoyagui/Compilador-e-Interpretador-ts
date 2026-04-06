import * as AST from "./ast";

export class Interpreter {
  private ambiente = new Map<string, any>();

  public interpretar(programa: AST.Programa) {
    for (const comando of programa.comandos) {
      this.avaliar(comando);
    }
  }

  // ==========================================
  // NOVA FUNÇÃO: Reconstrói a árvore como texto
  // ==========================================
  private formatarNode(no: AST.ASTNode): string {
    switch (no.tipoNode) {
      case "NumLiteral":
        return (no as AST.NumLiteral).valor.toString();
      case "Identificador":
        return (no as AST.Identificador).nome;
      case "OperacaoBinaria": {
        const op = no as AST.OperacaoBinaria;
        const esq = this.formatarNode(op.esquerda);
        const dir = this.formatarNode(op.direita);
        // Coloca parênteses em volta para provar como a AST foi montada!
        return `(${esq} ${op.operador.lexeme} ${dir})`;
      }
      case "OperacaoUnaria": {
        const op = no as AST.OperacaoUnaria;
        return `${op.operador.lexeme}${this.formatarNode(op.operando)}`;
      }
      default:
        return "[Expressão]";
    }
  }

  // ==========================================
  // AVALIADOR PRINCIPAL
  // ==========================================
  private avaliar(no: AST.ASTNode): any {
    switch (no.tipoNode) {
      
      case "NumLiteral":
        return (no as AST.NumLiteral).valor;

      case "Identificador": {
        const nome = (no as AST.Identificador).nome;
        if (!this.ambiente.has(nome)) {
          throw new Error(`Erro de Execução: Variável '${nome}' não foi declarada.`);
        }
        return this.ambiente.get(nome);
      }

      case "OperacaoBinaria": {
        const op = no as AST.OperacaoBinaria;
        const esq = this.avaliar(op.esquerda);
        const dir = this.avaliar(op.direita);
        
        switch (op.operador.type) {
          case "OP_SOMA": return esq + dir;
          case "OP_SUB": return esq - dir;
          case "OP_MULT": return esq * dir;
          case "OP_DIV": return esq / dir;
          case "OP_MOD": return esq % dir;
          case "OP_IGUAL": return esq === dir;
          case "OP_DIFERENTE": return esq !== dir;
          case "OP_MENOR": return esq < dir;
          case "OP_MENOR_IGUAL": return esq <= dir;
          case "OP_MAIOR": return esq > dir;
          case "OP_MAIOR_IGUAL": return esq >= dir;
          case "OP_E": return esq && dir;
          case "OP_OU": return esq || dir;
        }
        break;
      }

      case "OperacaoUnaria": {
        const opU = no as AST.OperacaoUnaria;
        const valor = this.avaliar(opU.operando);
        if (opU.operador.type === "OP_SUB") return -valor;
        if (opU.operador.type === "OP_NAO") return !valor;
        break;
      }

      case "Declaracao": {
        const dec = no as AST.Declaracao;
        const valor = this.avaliar(dec.valor);
        this.ambiente.set(dec.nome.lexeme, valor);
        return;
      }

      case "Atribuicao": {
        const atrib = no as AST.Atribuicao;
        const nome = atrib.nome.lexeme;
        if (!this.ambiente.has(nome)) {
          throw new Error(`Erro de Execução: Variável '${nome}' não foi declarada.`);
        }
        const valor = this.avaliar(atrib.valor);
        this.ambiente.set(nome, valor);
        return;
      }

      case "Exibicao": {
        const exibe = no as AST.Exibicao;
        
        // 1. Calcula o resultado real
        const valor = this.avaliar(exibe.expressao);
        
        // 2. Extrai como a AST montou a expressão
        const textoExpressao = this.formatarNode(exibe.expressao);
        
        // 3. Imprime bonitão com cores!
        const ciano = "\x1b[36m";
        const verde = "\x1b[32m";
        const reset = "\x1b[0m";
        const negrito = "\x1b[1m";
        
        console.log(`  📝  ${ciano}${textoExpressao}${reset}  ➡️   ${verde}${negrito}${valor}${reset}`);
        return;
      }

      case "Condicional": {
        const cond = no as AST.Condicional;
        const condicaoIsTrue = this.avaliar(cond.condicao);
        
        if (condicaoIsTrue) {
          for (const cmd of cond.blocoVerdadeiro) {
            this.avaliar(cmd);
          }
        } else if (cond.blocoFalso) {
          for (const cmd of cond.blocoFalso) {
            this.avaliar(cmd);
          }
        }
        return;
      }
    }
  }
}