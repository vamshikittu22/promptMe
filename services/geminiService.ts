
import { GoogleGenAI, Type } from "@google/genai";
import { BlueprintType, PromptStyle, TargetModel, PromptSpecPack } from '../types';

const API_KEY = process.env.API_KEY || '';

const PROMPT_PACK_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    metadata: {
      type: Type.OBJECT,
      properties: {
        blueprintType: { type: Type.STRING },
        promptStyle: { type: Type.STRING },
        targetModels: { type: Type.ARRAY, items: { type: Type.STRING } }
      },
      required: ["blueprintType", "promptStyle", "targetModels"]
    },
    problem_objective: { type: Type.STRING },
    user_inputs: {
      type: Type.OBJECT,
      properties: {
        description: { type: Type.STRING },
        fields: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              type: { type: Type.STRING },
              required: { type: Type.BOOLEAN },
              description: { type: Type.STRING },
              example: { type: Type.STRING }
            },
            required: ["name", "type", "required", "description"]
          }
        }
      },
      required: ["description", "fields"]
    },
    model_role_and_behavior: { type: Type.STRING },
    prompt_template: {
      type: Type.OBJECT,
      properties: {
        style: { type: Type.STRING },
        system_prompt: { type: Type.STRING, nullable: true },
        user_prompt_template: { type: Type.STRING },
        examples: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              input: { type: Type.STRING },
              ideal_output_description: { type: Type.STRING }
            },
            required: ["input", "ideal_output_description"]
          }
        }
      },
      required: ["style", "user_prompt_template"]
    },
    output_contract: {
      type: Type.OBJECT,
      properties: {
        format_description: { type: Type.STRING },
        schema: {
          type: Type.OBJECT,
          properties: {
            type: { type: Type.STRING },
            fields: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  type: { type: Type.STRING },
                  required: { type: Type.BOOLEAN },
                  description: { type: Type.STRING }
                },
                required: ["name", "type", "required", "description"]
              }
            }
          }
        },
        tone_constraints: { type: Type.STRING },
        length_constraints: { type: Type.STRING }
      },
      required: ["format_description", "tone_constraints", "length_constraints"]
    },
    evaluation_rubric: {
      type: Type.OBJECT,
      properties: {
        criteria: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              description: { type: Type.STRING },
              scale: { type: Type.STRING },
              ideal_score_description: { type: Type.STRING }
            },
            required: ["name", "description", "scale", "ideal_score_description"]
          }
        },
        self_check_instructions: { type: Type.STRING }
      },
      required: ["criteria", "self_check_instructions"]
    },
    model_variants: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          model: { type: Type.STRING },
          notes: { type: Type.STRING },
          system_prompt_override: { type: Type.STRING, nullable: true },
          user_prompt_template_override: { type: Type.STRING, nullable: true }
        },
        required: ["model", "notes"]
      }
    }
  },
  required: [
    "metadata", "problem_objective", "user_inputs", "model_role_and_behavior", 
    "prompt_template", "output_contract", "evaluation_rubric", "model_variants"
  ]
};

export async function generatePromptPack(
  idea: string,
  blueprint: BlueprintType,
  style: PromptStyle,
  targets: TargetModel[],
  answers: Record<string, string>
): Promise<PromptSpecPack> {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const systemInstruction = `You are PromptSmith, a world-class prompt engineer. 
Your goal is to transform rough user ideas and interview answers into a high-quality "Prompt Spec Pack".
This pack serves as a production-grade blueprint for LLMs.

Follow these strict rules for styles:
- role_based: Use explicit "You are a [Persona]..." instructions.
- context_craft: Use clearly delineated sections for Context, Request, Action, Frame, and Template.
- system_user_split: Provide a high-level System Prompt and a User Template with {{handlebars}} placeholders.
- json_contract: Start with schema definitions and mandate strictly valid JSON output without any conversational preamble.
- evaluation_aware: Add internal checkpoints where the model evaluates its own draft against a rubric before finalized output.

If the user targets specific models (e.g. Claude, OpenAI), provide "model_variants" that adjust the core prompt to known model best practices (e.g., XML tags for Claude, Markdown for Gemini).

Return only valid JSON matching the requested schema.`;

  const prompt = `
  INITIAL IDEA: ${idea}
  BLUEPRINT: ${blueprint}
  DESIRED STYLE: ${style}
  TARGET MODELS: ${targets.join(', ')}
  
  INTERVIEW ANSWERS:
  ${Object.entries(answers).map(([key, val]) => `- ${key}: ${val}`).join('\n')}
  
  Please construct the full Prompt Spec Pack.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: PROMPT_PACK_SCHEMA as any,
      thinkingConfig: { thinkingBudget: 4000 }
    }
  });

  return JSON.parse(response.text);
}

export async function refinePromptPack(
  currentPack: PromptSpecPack,
  instruction: string
): Promise<PromptSpecPack> {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const systemInstruction = `You are refining an existing Prompt Spec Pack based on user feedback. 
Keep the overall structure but apply the specific refinement requested. 
Return only the updated valid JSON matching the pack schema.`;

  const prompt = `
  CURRENT PACK:
  ${JSON.stringify(currentPack, null, 2)}
  
  REFINEMENT INSTRUCTION: ${instruction}
  
  Please update the pack.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: PROMPT_PACK_SCHEMA as any,
      thinkingConfig: { thinkingBudget: 4000 }
    }
  });

  return JSON.parse(response.text);
}
