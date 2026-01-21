
import React, { useState } from 'react';
import { PromptSpecPack, TargetModel } from '../types';
import { Card } from './Layout';

interface ResultsPanelProps {
  specPack: PromptSpecPack;
  onRefine: (instruction: string) => void;
  isRefining: boolean;
  onReset: () => void;
}

const ResultsPanel: React.FC<ResultsPanelProps> = ({ specPack, onRefine, isRefining, onReset }) => {
  const [activeTab, setActiveTab] = useState<'spec' | 'system' | 'templates' | 'variants'>('spec');
  const [copied, setCopied] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="mb-8">
      <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 border-b border-slate-800 pb-2">{title}</h3>
      <div className="text-slate-300 leading-relaxed">
        {children}
      </div>
    </div>
  );

  const CodeBlock: React.FC<{ title: string; content: string; id: string }> = ({ title, content, id }) => (
    <div className="mb-6 group">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-semibold text-slate-400">{title}</span>
        <button 
          onClick={() => copyToClipboard(content, id)}
          className="text-xs px-2 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded text-slate-300 transition-colors"
        >
          {copied === id ? <><i className="fas fa-check text-emerald-500 mr-1"></i> Copied</> : <><i className="fas fa-copy mr-1"></i> Copy</>}
        </button>
      </div>
      <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 font-mono text-sm text-blue-100 whitespace-pre-wrap">
        {content}
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in zoom-in-95 duration-700">
      {/* Sidebar Controls */}
      <div className="lg:col-span-1 space-y-6">
        <Card className="p-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white">
              <i className="fas fa-check-circle text-xl"></i>
            </div>
            <div>
              <h2 className="font-bold text-white">Spec Generated</h2>
              <p className="text-xs text-slate-400">Optimized for production</p>
            </div>
          </div>

          <div className="space-y-2">
            <button 
              onClick={() => setActiveTab('spec')}
              className={`w-full text-left px-4 py-3 rounded-lg flex items-center justify-between transition-all ${activeTab === 'spec' ? 'bg-blue-600 text-white shadow-lg' : 'bg-slate-900 text-slate-400 hover:bg-slate-800'}`}
            >
              <span className="font-semibold text-sm">Full Specification</span>
              <i className="fas fa-file-contract text-xs opacity-50"></i>
            </button>
            {specPack.prompt_template.system_prompt && (
              <button 
                onClick={() => setActiveTab('system')}
                className={`w-full text-left px-4 py-3 rounded-lg flex items-center justify-between transition-all ${activeTab === 'system' ? 'bg-blue-600 text-white shadow-lg' : 'bg-slate-900 text-slate-400 hover:bg-slate-800'}`}
              >
                <span className="font-semibold text-sm">System Prompt</span>
                <i className="fas fa-terminal text-xs opacity-50"></i>
              </button>
            )}
            <button 
              onClick={() => setActiveTab('templates')}
              className={`w-full text-left px-4 py-3 rounded-lg flex items-center justify-between transition-all ${activeTab === 'templates' ? 'bg-blue-600 text-white shadow-lg' : 'bg-slate-900 text-slate-400 hover:bg-slate-800'}`}
            >
              <span className="font-semibold text-sm">Template Blocks</span>
              <i className="fas fa-code text-xs opacity-50"></i>
            </button>
            <button 
              onClick={() => setActiveTab('variants')}
              className={`w-full text-left px-4 py-3 rounded-lg flex items-center justify-between transition-all ${activeTab === 'variants' ? 'bg-blue-600 text-white shadow-lg' : 'bg-slate-900 text-slate-400 hover:bg-slate-800'}`}
            >
              <span className="font-semibold text-sm">Model Variants</span>
              <i className="fas fa-project-diagram text-xs opacity-50"></i>
            </button>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest mb-4">Refine Spec</h3>
          <div className="grid grid-cols-2 gap-2 mb-4">
            <button onClick={() => onRefine("Simplify the language for a general audience")} className="text-xs p-2 bg-slate-900 border border-slate-700 text-slate-400 rounded hover:bg-slate-800 hover:text-white transition-colors">Simplify Language</button>
            <button onClick={() => onRefine("Make the constraints more strict and enterprise-ready")} className="text-xs p-2 bg-slate-900 border border-slate-700 text-slate-400 rounded hover:bg-slate-800 hover:text-white transition-colors">More Enterprise</button>
            <button onClick={() => onRefine("Focus more on few-shot examples for consistency")} className="text-xs p-2 bg-slate-900 border border-slate-700 text-slate-400 rounded hover:bg-slate-800 hover:text-white transition-colors">Add Examples</button>
            <button onClick={() => onRefine("Shorten the final output length significantly")} className="text-xs p-2 bg-slate-900 border border-slate-700 text-slate-400 rounded hover:bg-slate-800 hover:text-white transition-colors">Shorter Outputs</button>
          </div>
          {isRefining && (
            <div className="flex items-center justify-center py-2 text-blue-400 text-xs italic">
              <i className="fas fa-spinner fa-spin mr-2"></i> Refining...
            </div>
          )}
          <button onClick={onReset} className="w-full mt-2 py-2 text-slate-500 hover:text-slate-300 text-xs uppercase font-bold tracking-widest border border-slate-800 rounded transition-colors">
            Start Over
          </button>
        </Card>
      </div>

      {/* Main Content Area */}
      <div className="lg:col-span-2">
        <Card className="p-8 min-h-[600px]">
          {activeTab === 'spec' && (
            <div className="animate-in fade-in slide-in-from-right-4">
              <Section title="Problem & Objective">
                <p>{specPack.problem_objective}</p>
              </Section>
              
              <Section title="Model Role & Behavior">
                <p className="italic bg-slate-900/50 p-4 border-l-4 border-blue-500 rounded">
                  {specPack.model_role_and_behavior}
                </p>
              </Section>

              <Section title="Expected User Inputs">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {specPack.user_inputs.fields.map((f, i) => (
                    <div key={i} className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                      <div className="flex justify-between mb-1">
                        <span className="font-bold text-blue-400 text-sm">`{f.name}`</span>
                        <span className="text-[10px] text-slate-500 uppercase">{f.type} {f.required ? '(Req)' : ''}</span>
                      </div>
                      <p className="text-xs text-slate-400">{f.description}</p>
                    </div>
                  ))}
                </div>
              </Section>

              <Section title="Output Contract & Evaluation">
                <p className="mb-4">{specPack.output_contract.format_description}</p>
                <div className="space-y-4">
                  {specPack.evaluation_rubric.criteria.map((c, i) => (
                    <div key={i} className="flex items-start space-x-3 text-sm">
                      <div className="w-6 h-6 bg-emerald-500/10 text-emerald-500 rounded flex items-center justify-center flex-shrink-0">
                        {i+1}
                      </div>
                      <div>
                        <span className="font-bold text-slate-200">{c.name}:</span>
                        <span className="ml-1 text-slate-400">{c.description}</span>
                        <div className="text-[10px] mt-1 uppercase tracking-wider text-emerald-500">Goal: {c.ideal_score_description} ({c.scale})</div>
                      </div>
                    </div>
                  ))}
                </div>
              </Section>
            </div>
          )}

          {activeTab === 'system' && specPack.prompt_template.system_prompt && (
            <div className="animate-in fade-in slide-in-from-right-4">
              <h2 className="text-xl font-bold text-white mb-6">System Prompt</h2>
              <p className="text-sm text-slate-400 mb-6">This is the core behavioral instruction set for the model. Copy this into your system prompt or instruction block.</p>
              <CodeBlock 
                id="system-prompt-dedicated"
                title="CORE SYSTEM INSTRUCTIONS" 
                content={specPack.prompt_template.system_prompt} 
              />
            </div>
          )}

          {activeTab === 'templates' && (
            <div className="animate-in fade-in slide-in-from-right-4">
              <h2 className="text-xl font-bold text-white mb-6">Prompt Templates</h2>
              {specPack.prompt_template.system_prompt && (
                <CodeBlock 
                  id="system-prompt"
                  title="SYSTEM PROMPT" 
                  content={specPack.prompt_template.system_prompt} 
                />
              )}
              <CodeBlock 
                id="user-prompt"
                title="USER PROMPT TEMPLATE" 
                content={specPack.prompt_template.user_prompt_template} 
              />
              
              <Section title="Few-Shot Examples">
                {specPack.prompt_template.examples.map((ex, i) => (
                  <div key={i} className="mb-4 bg-slate-900/30 border border-slate-800 rounded p-4">
                    <div className="text-xs font-bold text-slate-500 mb-1">EXAMPLE {i+1}</div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <div className="text-[10px] uppercase text-blue-400 mb-1">Input</div>
                        <div className="text-sm font-mono">{typeof ex.input === 'string' ? ex.input : JSON.stringify(ex.input)}</div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase text-emerald-400 mb-1">Ideal Output</div>
                        <div className="text-sm italic text-slate-400">{ex.ideal_output_description}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </Section>
            </div>
          )}

          {activeTab === 'variants' && (
            <div className="animate-in fade-in slide-in-from-right-4">
              <h2 className="text-xl font-bold text-white mb-6">Model-Specific Adjustments</h2>
              <p className="text-sm text-slate-400 mb-8">Refined prompt configurations optimized for specific model architectures and behaviors.</p>
              
              <div className="space-y-12">
                {specPack.model_variants.map((v, i) => (
                  <div key={i} className="border-t border-slate-800 pt-8 first:border-0 first:pt-0">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="px-3 py-1 bg-indigo-500/20 text-indigo-400 text-xs font-bold rounded uppercase">
                        {v.model}
                      </div>
                      <p className="text-sm text-slate-300 font-medium italic">"{v.notes}"</p>
                    </div>
                    {v.system_prompt_override && (
                      <CodeBlock id={`sys-override-${i}`} title="System Override" content={v.system_prompt_override} />
                    )}
                    {v.user_prompt_template_override && (
                      <CodeBlock id={`user-override-${i}`} title="User Template Override" content={v.user_prompt_template_override} />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default ResultsPanel;
