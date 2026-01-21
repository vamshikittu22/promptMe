
import { BlueprintType, PromptStyle, TargetModel, InterviewQuestion } from './types';

export const BLUEPRINT_CONFIGS: Record<BlueprintType, { title: string; description: string; questions: InterviewQuestion[] }> = {
  [BlueprintType.CHAT_ASSISTANT]: {
    title: 'Chat Assistant / Copilot',
    description: 'For product copilots, support bots, and internal agents.',
    questions: [
      { id: 'domain', label: 'Domain & Product', description: 'What industry or product does this assistant live in?' },
      { id: 'persona', label: 'User Persona', description: 'Who are the primary users of this tool?' },
      { id: 'tasks', label: 'Core Tasks', description: 'What 3-5 specific tasks must it perform perfectly?' },
      { id: 'tools', label: 'Available Tools', description: 'Does it have access to specific data or external APIs?' },
      { 
        id: 'tone', 
        label: 'Tone & Voice', 
        description: 'Set the granular tone from very formal to very casual.',
        uiType: 'slider',
        sliderLabels: ['Very Formal', 'Formal', 'Professional', 'Neutral', 'Friendly', 'Casual', 'Very Casual']
      },
      { id: 'safety', label: 'Safety & Constraints', description: 'What should it never do or say?' }
    ]
  },
  [BlueprintType.CONTENT_ENGINE]: {
    title: 'Content Engine',
    description: 'For blogs, social media, landing pages, and marketing copy.',
    questions: [
      { id: 'audience', label: 'Target Audience', description: 'Who are we writing for?' },
      { id: 'channel', label: 'Distribution Channel', description: 'LinkedIn, Blog post, Email, SEO Page?' },
      { 
        id: 'voice', 
        label: 'Brand Voice', 
        description: 'Set the granular voice from very formal to very casual.',
        uiType: 'slider',
        sliderLabels: ['Very Formal', 'Formal', 'Professional', 'Neutral', 'Friendly', 'Casual', 'Very Casual']
      },
      { id: 'length', label: 'Length Requirements', description: 'Word counts or structural constraints?' },
      { id: 'seo', label: 'SEO Constraints', description: 'Primary keywords or meta requirements?' },
      { id: 'examples', label: 'Successful Examples', description: 'Links or descriptions of existing content you like.' }
    ]
  },
  [BlueprintType.JSON_API]: {
    title: 'JSON / API Generator',
    description: 'For structured data extraction or conversion to be used by code.',
    questions: [
      { id: 'fields', label: 'Key Fields', description: 'What fields (keys) are required in the JSON?' },
      { id: 'types', label: 'Data Types', description: 'Are these strings, numbers, enums, or nested objects?' },
      { id: 'validation', label: 'Validation Rules', description: 'Regex, range limits, or enum options?' },
      { id: 'error_handling', label: 'Fallback Logic', description: 'What should it do if data is missing? (e.g. return null)' },
      { id: 'input_source', label: 'Input Source', description: 'What kind of raw text is it parsing?' }
    ]
  },
  [BlueprintType.IMAGE_PROMPT]: {
    title: 'Image Prompt Architect',
    description: 'Richly descriptive prompts for Midjourney, DALL-E, or Imagen.',
    questions: [
      { id: 'subject', label: 'Main Subject', description: 'What is the central focus of the image?' },
      { id: 'style', label: 'Art Style', description: 'Photorealistic, cyberpunk, impressionist, claymation?' },
      { id: 'mood', label: 'Mood / Atmosphere', description: 'Ethereal, dark, vibrant, nostalgic?' },
      { id: 'lighting', label: 'Lighting & Camera', description: 'Golden hour, soft focus, 35mm, macro?' },
      { id: 'aspect_ratio', label: 'Aspect Ratio', description: '1:1, 16:9, 9:16, 4:5?' }
    ]
  }
};

export const STYLE_CONFIGS: Record<PromptStyle, { title: string; description: string }> = {
  [PromptStyle.ROLE_BASED]: {
    title: 'Role-based',
    description: 'Focuses on strong persona and expertise definition.'
  },
  [PromptStyle.CONTEXT_CRAFT]: {
    title: 'CRAFT Framework',
    description: 'Context, Request, Action, Frame, Template format.'
  },
  [PromptStyle.SYSTEM_USER_SPLIT]: {
    title: 'System/User Split',
    description: 'Clean separation for API integration with structured variables.'
  },
  [PromptStyle.JSON_CONTRACT]: {
    title: 'JSON Contract',
    description: 'Schema-first prompts that enforce strictly valid JSON output.'
  },
  [PromptStyle.EVALUATION_AWARE]: {
    title: 'Evaluation-Aware',
    description: 'Includes internal rubrics for the model to self-check against.'
  },
  [PromptStyle.AUTO]: {
    title: 'Auto-Detect',
    description: 'Let the Architect decide the best structure for your goal.'
  }
};

export const TARGET_MODELS = [
  { id: TargetModel.GEMINI, name: 'Gemini (Primary)', icon: 'fa-star' },
  { id: TargetModel.OPENAI, name: 'OpenAI (GPT-4o)', icon: 'fa-bolt' },
  { id: TargetModel.CLAUDE, name: 'Claude 3.5 Sonnet', icon: 'fa-robot' },
  { id: TargetModel.IMAGE_GENERIC, name: 'Image Generators', icon: 'fa-image' }
];
