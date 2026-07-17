import { GoogleGenAI } from "@google/genai";
import { CostItem } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getBusinessAdvice = async (costs: CostItem[]): Promise<string> => {
  try {
    const costsJson = JSON.stringify(costs);
    
    const prompt = `
      Atue como um consultor financeiro especialista em criação de empresas em Portugal.
      Analise a seguinte lista de custos fornecida por um empreendedor:
      ${costsJson}

      Por favor, forneça:
      1. Um breve resumo da estrutura de custos.
      2. Identifique custos obrigatórios em Portugal que possam estar em falta (ex: Segurança Social, Seguros Obrigatórios, Contabilista Certificado, IES, Taxas municipais).
      3. Uma recomendação sobre a viabilidade financeira do primeiro ano.
      
      Mantenha a resposta concisa, profissional e formatada em Markdown. Use o símbolo € para valores monetários.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Não foi possível gerar uma análise no momento.";
  } catch (error) {
    console.error("Erro ao contactar Gemini:", error);
    return "Ocorreu um erro ao gerar a análise. Verifique a sua chave API e tente novamente.";
  }
};
