
export enum BlueprintType {
  CHAT_ASSISTANT = 'chat_assistant',
  CONTENT_ENGINE = 'content_engine',
  JSON_API = 'json_api',
  IMAGE_PROMPT = 'image_prompt'
}

export enum PromptStyle {
  ROLE_BASED = 'role_based',
  CONTEXT_CRAFT = 'context_craft',
  SYSTEM_USER_SPLIT = 'system_user_split',
  JSON_CONTRACT = 'json_contract',
  EVALUATION_AWARE = 'evaluation_aware',
  AUTO = 'auto'
}

export enum TargetModel {
  GEMINI = 'gemini',
  OPENAI = 'openai',
  CLAUDE = 'claude',
  IMAGE_GENERIC = 'image_generic'
}

export interface InterviewQuestion {
  id: string;
  label: string;
  description?: string;
  placeholder?: string;
  uiType?: 'textarea' | 'slider';
  sliderLabels?: string[];
}

export interface UserInput {
  name: string;
  type: string;
  required: boolean;
  description: string;
  example: any;
}

export interface PromptExample {
  input: any;
  ideal_output_description: string;
}

export interface OutputContractField {
  name: string;
  type: string;
  required: boolean;
  description: string;
}

export interface EvalCriterion {
  name: string;
  description: string;
  scale: string;
  ideal_score_description: string;
}

export interface ModelVariant {
  model: TargetModel;
  notes: string;
  system_prompt_override: string | null;
  user_prompt_template_override: string | null;
}

export interface PromptSpecPack {
  metadata: {
    blueprintType: BlueprintType;
    promptStyle: PromptStyle;
    targetModels: TargetModel[];
  };
  problem_objective: string;
  user_inputs: {
    description: string;
    fields: UserInput[];
  };
  model_role_and_behavior: string;
  prompt_template: {
    style: PromptStyle;
    system_prompt: string | null;
    user_prompt_template: string;
    examples: PromptExample[];
  };
  output_contract: {
    format_description: string;
    schema: {
      type: string;
      fields: OutputContractField[];
    };
    tone_constraints: string;
    length_constraints: string;
  };
  evaluation_rubric: {
    criteria: EvalCriterion[];
    self_check_instructions: string;
  };
  model_variants: ModelVariant[];
}

export type AppStep = 'setup' | 'interview' | 'generating' | 'review';

export interface AppState {
  step: AppStep;
  idea: string;
  blueprintType: BlueprintType;
  promptStyle: PromptStyle;
  targetModels: TargetModel[];
  currentQuestionIndex: number;
  answers: Record<string, string>;
  specPack: PromptSpecPack | null;
  isRefining: boolean;
}
