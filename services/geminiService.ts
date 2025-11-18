import { GoogleGenAI, Type } from "@google/genai";
import type { Schema } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("A variável de ambiente API_KEY não foi definida");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        tables: {
            type: Type.ARRAY,
            description: "List of tables in the database.",
            items: {
                type: Type.OBJECT,
                properties: {
                    name: {
                        type: Type.STRING,
                        description: "Name of the table."
                    },
                    columns: {
                        type: Type.ARRAY,
                        description: "Columns in the table.",
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                name: {
                                    type: Type.STRING,
                                    description: "Name of the column."
                                },
                                dataType: {
                                    type: Type.STRING,
                                    description: "SQL data type of the column (e.g., INT, VARCHAR(255), DATE)."
                                },
                                isPrimaryKey: {
                                    type: Type.BOOLEAN,
                                    description: "True if this column is the primary key."
                                },
                                foreignKey: {
                                    type: Type.OBJECT,
                                    nullable: true,
                                    description: "Describes the foreign key relationship, if any.",
                                    properties: {
                                        referencesTable: {
                                            type: Type.STRING,
                                            description: "The table this foreign key references."
                                        },
                                        referencesColumn: {
                                            type: Type.STRING,
                                            description: "The column in the referenced table."
                                        }
                                    }
                                }
                            },
                            required: ["name", "dataType"]
                        }
                    },
                    data: {
                        type: Type.STRING,
                        description: "Uma string JSON representando um array de 3 a 5 linhas de dados de amostra fictícios e realistas. Cada item no array deve ser um objeto JSON onde as chaves são os nomes das colunas e os valores são os dados correspondentes. Exemplo: '[{\"id\": 1, \"nome\": \"João Silva\"}, {\"id\": 2, \"nome\": \"Maria Souza\"}]'",
                    }
                },
                required: ["name", "columns", "data"]
            }
        }
    },
    required: ["tables"]
};

export const generateDatabaseSchema = async (prompt: string, sampleRows: number = 5): Promise<Schema> => {
    const systemInstruction = `Você é um arquiteto de banco de dados especialista. Sua tarefa é projetar um esquema de banco de dados relacional normalizado com base na descrição de um usuário.
Você deve gerar tabelas, colunas com tipos de dados SQL apropriados, chaves primárias e relacionamentos de chave estrangeira.
Para cada tabela, você também deve gerar ${sampleRows} entradas de dados fictícios realistas.
Sua saída inteira deve ser um único objeto JSON válido que adere ao esquema fornecido e nada mais.
NÃO inclua nenhum texto explicativo, formatação de markdown ou cercas de código ao redor do JSON.
O campo 'data' DEVE conter uma string JSON perfeitamente formatada, sem caracteres ou comentários adicionais fora da sintaxe JSON padrão. Verifique novamente se a string JSON interna é válida antes de finalizar a saída.
Os dados devem ser variados e realistas para o contexto. Garanta que os valores de chave estrangeira correspondam aos valores de chave primária existentes nas tabelas referenciadas.
`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                systemInstruction: systemInstruction,
                responseMimeType: "application/json",
                responseSchema: responseSchema,
            },
        });

        const jsonText = response.text.trim();
        const parsedJson = JSON.parse(jsonText);
        
        // Validação básica
        if (!parsedJson.tables || !Array.isArray(parsedJson.tables)) {
            throw new Error("Formato de esquema inválido recebido da API.");
        }

        // A API retorna o campo 'data' como uma string, então precisamos analisá-lo.
        for (const table of parsedJson.tables) {
            if (table.data && typeof table.data === 'string') {
                try {
                    table.data = JSON.parse(table.data);
                } catch (e) {
                    console.error(`Falha ao analisar dados para a tabela ${table.name}:`, table.data);
                    // Define como array vazio em caso de falha na análise para evitar quebrar o aplicativo
                    table.data = [];
                }
            }
        }

        return parsedJson as Schema;
    } catch (error) {
        console.error("Erro ao gerar o esquema do banco de dados:", error);
        if (error instanceof Error) {
            throw new Error(`Falha ao gerar o esquema: ${error.message}`);
        }
        throw new Error("Ocorreu um erro desconhecido ao gerar o esquema.");
    }
};