import { GoogleGenAI, Type, Schema } from "@google/genai";
import { EvaluationConfig, EvaluationResponse, ResultadoAprendizaje } from "../types";

const getClient = () => {
  const localKey = localStorage.getItem('GEMINI_API_KEY');
  const apiKey = localKey || process.env.API_KEY;

  // Warning: If no key is found, the SDK will throw an error when making a request.
  // We pass undefined/empty string to let the SDK handle the error or fallback if possible,
  // but logically we need a key.
  return new GoogleGenAI({ apiKey: apiKey || '' });
};

// JSON Schema for the evaluation response
const evaluationSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    grade: { type: Type.NUMBER, description: "Nota numérica del 0 al 10." },
    reasoning: { type: Type.STRING, description: "Justificación detallada de la nota basada en los criterios." },
    rubric: {
      type: Type.ARRAY,
      description: "Tabla de rúbrica con los criterios evaluados.",
      items: {
        type: Type.OBJECT,
        properties: {
          criterion: { type: Type.STRING, description: "Descripción del aspecto o criterio evaluado." },
          levels: {
            type: Type.ARRAY,
            description: "Descripciones para 4 niveles: [Insuficiente, Suficiente, Notable, Sobresaliente]",
            items: { type: Type.STRING }
          },
          selectedLevel: {
            type: Type.NUMBER,
            description: "Índice del nivel seleccionado (0=Insuficiente, 1=Suficiente, 2=Notable, 3=Sobresaliente)"
          }
        },
        required: ["criterion", "levels", "selectedLevel"]
      }
    },
    teacherSection: {
      type: Type.OBJECT,
      properties: {
        highlights: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Lista de aspectos positivos o a destacar."
        },
        improvements: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Lista de aspectos a mejorar."
        }
      },
      required: ["highlights", "improvements"]
    },
    studentFeedback: { type: Type.STRING, description: "Feedback constructivo dirigido al alumno." }
  },
  required: ["grade", "reasoning", "rubric", "teacherSection", "studentFeedback"]
};

export const evaluateWorksheet = async (
  fileBase64: string,
  mimeType: string,
  selectedRAs: ResultadoAprendizaje[],
  config: EvaluationConfig,
  existingRubric?: any[] // Optional: RubricRow[] but avoiding circular dependency issues if types are separate, checking imports
): Promise<EvaluationResponse> => {
  const ai = getClient();

  // Construct the criteria text
  const criteriaText = selectedRAs.map(ra =>
    `RA ${ra.id}: ${ra.title}\nCriterios:\n${ra.criterios.map(c => `- ${c.id}: ${c.description}`).join('\n')}`
  ).join('\n\n');

  const wordCountInstructions = `
    Longitud de la respuesta para el profesor (reasoning, highlights, improvements): ${config.teacherWordCount}.
    Longitud del feedback para el alumno: ${config.studentWordCount}.
    'short' es ~50 palabras, 'medium' es ~150 palabras, 'long' es ~300 palabras.
  `;

  let prompt = "";

  if (existingRubric && existingRubric.length > 0) {
    // Scenario: Reuse existing rubric structure
    const rubricJson = JSON.stringify(existingRubric, null, 2);
    prompt = `
    Actúa como un profesor experto y evaluador riguroso.
    Analiza la siguiente ficha (imagen o documento) entregada por un alumno.
    
    ESTA ES UNA TAREA DE RE-EVALUACIÓN USANDO UNA RÚBRICA EXISTENTE.
    Debes usar EXACTAMENTE la misma estructura de rúbrica que se proporciona a continuación. NO generes nuevos criterios ni cambies las descripciones de los niveles.
    
    RÚBRICA A UTILIZAR:
    ${rubricJson}
    
    TAREA PRINCIPAL:
    1. Analiza el trabajo del alumno frente a la rúbrica proporcionada.
    2. Para cada criterio de la rúbrica proporcionada, selecciona el nivel (selectedLevel) que corresponde al desempeño del alumno (0=Insuficiente, 1=Suficiente, 2=Notable, 3=Sobresaliente).
    3. Calcula la nota final (0-10) basándote en esta evaluación.
    
    Adicionalmente:
    - Justifica la nota global.
    - Ofrece aspectos a destacar y mejorar.
    - Ofrece un feedback constructivo para el alumno.
    
    ${wordCountInstructions}
    
    Responde en formato JSON compatible con el esquema, manteniendo los criterios y niveles de la rúbrica original.
  `;
  } else {
    // Scenario: Generate new rubric
    prompt = `
    Actúa como un profesor experto y evaluador riguroso.
    Analiza la siguiente ficha (imagen o documento) entregada por un alumno.
    
    Evalúala basándote ESTRICTAMENTE en los siguientes Resultados de Aprendizaje (RA) y Criterios de Evaluación (CE):
    
    ${criteriaText}
    
    ${wordCountInstructions}
    
    TAREA PRINCIPAL:
    1. Genera una rúbrica de evaluación detallada. Selecciona los criterios clave de los RA proporcionados que apliquen a esta ficha.
    2. Para cada criterio de la rúbrica, define 4 niveles de desempeño (Insuficiente, Suficiente, Notable, Sobresaliente).
    3. Selecciona el nivel que corresponde al trabajo del alumno para cada criterio.
    4. Calcula la nota final (0-10) basándote en esta rúbrica.
    
    Adicionalmente:
    - Justifica la nota global.
    - Ofrece aspectos a destacar y mejorar.
    - Ofrece un feedback constructivo para el alumno.
    
    Responde en formato JSON.
  `;
  }

  try {
    const modelId = localStorage.getItem('GEMINI_MODEL') || 'gemini-2.5-flash';
    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          { inlineData: { mimeType, data: fileBase64 } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: evaluationSchema,
        // thinkingConfig removed as it might not be supported in 1.5 pro standard
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as EvaluationResponse;
    } else {
      throw new Error("No response text from Gemini");
    }
  } catch (error) {
    console.error("Error evaluating worksheet:", error);
    throw error;
  }
};

export const chatWithGemini = async (
  history: { role: string; parts: { text: string }[] }[],
  newMessage: string
) => {
  const ai = getClient();
  const modelId = localStorage.getItem('GEMINI_MODEL') || 'gemini-2.5-flash';
  const chat = ai.chats.create({
    model: modelId,
    history: history,
    config: {
      systemInstruction: "Eres un asistente virtual experto en educación y evaluación. Ayudas a los profesores a entender los criterios de evaluación y a los alumnos a mejorar sus trabajos."
    }
  });

  const response = await chat.sendMessage({ message: newMessage });
  return response.text;
};
