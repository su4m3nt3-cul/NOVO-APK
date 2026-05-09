import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Definitions of functions the AI can call
export const AI_FUNCTIONS: FunctionDeclaration[] = [
  {
    name: "registarTransacao",
    description: "Regista uma nova entrada ou saída (despesa) no sistema.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        tipo: { type: Type.STRING, enum: ["entrada", "saida"], description: "Tipo da transação" },
        valor: { type: Type.NUMBER, description: "Valor monetário da transação" },
        descricao: { type: Type.STRING, description: "Descrição opcional do que se trata" },
        categoria: { type: Type.STRING, description: "Categoria (ex: Tempo, Bebida, Snack, Despesa)" },
        metodo: { type: Type.STRING, enum: ["Dinheiro", "Multicaixa", "Transferência"], description: "Método de pagamento" }
      },
      required: ["tipo", "valor", "descricao", "categoria", "metodo"]
    }
  },
  {
    name: "alterarConfiguracao",
    description: "Altera as configurações do sistema como preço por hora ou estado do sistema.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        precoHora: { type: Type.NUMBER, description: "Novo preço por hora" },
        sistemaAberto: { type: Type.BOOLEAN, description: "Define se o sistema está aberto ou fechado" }
      }
    }
  },
  {
    name: "bloquearFuncionario",
    description: "Bloqueia ou desbloqueia um funcionário pelo ID.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        id: { type: Type.STRING, description: "ID do funcionário" },
        ativo: { type: Type.BOOLEAN, description: "Estado pretendido (true para ativo, false para bloqueado)" }
      },
      required: ["id", "ativo"]
    }
  }
];

export const getSystemIntelligence = async (appState: any) => {
  try {
    const response = await fetch("/api/intelligence", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ appState }),
    });
    
    if (!response.ok) throw new Error("Failed to fetch intelligence");
    const data = await response.json();
    return data.recomendas || [];
  } catch (error) {
    console.error("AI Error:", error);
    return [];
  }
};

export const chatWithManager = async (message: string, appState: any, history: any[] = []) => {
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, appState, history }),
    });
    
    if (!response.ok) throw new Error("Failed to fetch chat responding");
    const data = await response.json();
    return { response: { text: () => data.text } };
  } catch (error) {
    console.error("Chat Error:", error);
    return { response: { text: () => "Desculpa, ocorreu um erro ao contactar a minha inteligência central no APK. Verifica a ligação." } };
  }
};
