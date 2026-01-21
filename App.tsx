
import React, { useState, useCallback } from 'react';
import { 
  BlueprintType, 
  PromptStyle, 
  TargetModel, 
  AppState, 
  PromptSpecPack,
  InterviewQuestion
} from './types';
import { BLUEPRINT_CONFIGS, STYLE_CONFIGS, TARGET_MODELS } from './constants';
import { generatePromptPack, refinePromptPack } from './services/geminiService';
import { Container, Header, Card } from './components/Layout';
import ResultsPanel from './components/ResultsPanel';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    step: 'setup',
    idea: '',
    blueprintType: BlueprintType.CHAT_ASSISTANT,
    promptStyle: PromptStyle.ROLE_BASED,
    targetModels: [TargetModel.GEMINI],
    currentQuestionIndex: 0,
    answers: {},
    specPack: null,
    isRefining: false
  });

  const handleStartInterview = () => {
    if (state.idea.trim().length < 5) return;
    setState(prev => ({ ...prev, step: 'interview', currentQuestionIndex: 0, answers: {} }));
  };

  const handleAnswerChange = (questionId: string, answer: string) => {
    setState(prev => ({
      ...prev,
      answers: { ...prev.answers, [questionId]: answer }
    }));
  };

  const currentQuestions = BLUEPRINT_CONFIGS[state.blueprintType].questions;
  const currentQuestion = currentQuestions[state.currentQuestionIndex];

  const handleNextQuestion = () => {
    if (state.currentQuestionIndex < currentQuestions.length - 1) {
      setState(prev => ({ ...prev, currentQuestionIndex: prev.currentQuestionIndex + 1 }));
    } else {
      handleGenerate();
    }
  };

  const handlePrevQuestion = () => {
    if (state.currentQuestionIndex > 0) {
      setState(prev => ({ ...prev, currentQuestionIndex: prev.currentQuestionIndex - 1 }));
    } else {
      setState(prev => ({ ...prev, step: 'setup' }));
    }
  };

  const handleGenerate = async () => {
    setState(prev => ({ ...prev, step: 'generating' }));
    try {
      const pack = await generatePromptPack(
        state.idea,
        state.blueprintType,
        state.promptStyle,
        state.targetModels,
        state.answers
      );
      setState(prev => ({ ...prev, specPack: pack, step: 'review' }));
    } catch (error) {
      console.error(error);
      alert('Failed to architect prompt. Please try again.');
      setState(prev => ({ ...prev, step: 'interview' }));
    }
  };

  const handleRefine = async (instruction: string) => {
    if (!state.specPack) return;
    setState(prev => ({ ...prev, isRefining: true }));
    try {
      const refinedPack = await refinePromptPack(state.specPack, instruction);
      setState(prev => ({ ...prev, specPack: refinedPack, isRefining: false }));
    } catch (error) {
      console.error(error);
      alert('Refinement failed.');
      setState(prev => ({ ...prev, isRefining: false }));
    }
  };

  const toggleModel = (model: TargetModel) => {
    setState(prev => {
      const current = prev.targetModels;
      if (current.includes(model)) {
        if (current.length === 1) return prev; // Keep at least one
        return { ...prev, targetModels: current.filter(m => m !== model) };
      }
      return { ...prev, targetModels: [...current, model] };
    });
  };

  const renderInterviewInput = (question: InterviewQuestion) => {
    const currentValue = state.answers[question.id] || '';

    if (question.uiType === 'slider' && question.sliderLabels) {
      const labels = question.sliderLabels;
      const currentIndex = labels.indexOf(currentValue);
      const sliderVal = currentIndex === -1 ? Math.floor(labels.length / 2) : currentIndex;

      return (
        <div className="mb-12 pt-6">
          <input
            type="range"
            min="0"
            max={labels.length - 1}
            step="1"
            value={sliderVal}
            onChange={(e) => {
              const idx = parseInt(e.target.value);
              handleAnswerChange(question.id, labels[idx]);
            }}
            className="w-full h-3 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-blue-500 border border-slate-700"
          />
          <div className="flex justify-between mt-4">
            {labels.map((label, idx) => (
              <div 
                key={idx} 
                className={`text-[10px] font-bold uppercase transition-colors ${idx === sliderVal ? 'text-blue-400' : 'text-slate-600'}`}
                style={{ width: `${100 / labels.length}%`, textAlign: 'center' }}
              >
                {label}
              </div>
            ))}
          </div>
          <div className="mt-8 text-center">
            <span className="px-4 py-2 bg-blue-500/10 border border-blue-500/20 rounded-full text-blue-400 font-bold tracking-widest text-sm uppercase">
              Selected: {currentValue || labels[sliderVal]}
            </span>
          </div>
        </div>
      );
    }

    return (
      <textarea
        className="w-full h-40 bg-slate-900 border border-slate-700 rounded-lg p-4 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all mb-8"
        placeholder={question.placeholder || "Your answer (optional - skip if unsure)..."}
        value={currentValue}
        onChange={(e) => handleAnswerChange(question.id, e.target.value)}
        autoFocus
      />
    );
  };

  return (
    <Container>
      <Header />
      
      {state.step === 'setup' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in duration-500">
          <div className="space-y-6">
            <Card className="p-6">
              <label className="block text-sm font-semibold text-slate-300 mb-2 uppercase tracking-wide">
                1. Rough Idea
              </label>
              <textarea
                className="w-full h-32 bg-slate-900 border border-slate-700 rounded-lg p-4 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                placeholder="Describe your prompt idea in 1-3 sentences..."
                value={state.idea}
                onChange={(e) => setState(prev => ({ ...prev, idea: e.target.value }))}
              />
            </Card>

            <Card className="p-6">
              <label className="block text-sm font-semibold text-slate-300 mb-2 uppercase tracking-wide">
                2. Blueprint Type
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {Object.entries(BLUEPRINT_CONFIGS).map(([type, config]) => (
                  <button
                    key={type}
                    onClick={() => setState(prev => ({ ...prev, blueprintType: type as BlueprintType }))}
                    className={`text-left p-3 rounded-lg border transition-all ${
                      state.blueprintType === type 
                        ? 'bg-blue-600 border-blue-400 text-white shadow-lg' 
                        : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'
                    }`}
                  >
                    <div className="font-bold text-sm">{config.title}</div>
                    <div className="text-xs opacity-80 mt-1 line-clamp-1">{config.description}</div>
                  </button>
                ))}
              </div>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="p-6">
              <label className="block text-sm font-semibold text-slate-300 mb-2 uppercase tracking-wide">
                3. Prompt Style
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {Object.entries(STYLE_CONFIGS).map(([style, config]) => (
                  <button
                    key={style}
                    onClick={() => setState(prev => ({ ...prev, promptStyle: style as PromptStyle }))}
                    className={`text-left p-3 rounded-lg border transition-all ${
                      state.promptStyle === style 
                        ? 'bg-emerald-600 border-emerald-400 text-white shadow-lg' 
                        : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'
                    }`}
                  >
                    <div className="font-bold text-sm">{config.title}</div>
                    <div className="text-xs opacity-80 mt-1 line-clamp-1">{config.description}</div>
                  </button>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <label className="block text-sm font-semibold text-slate-300 mb-2 uppercase tracking-wide">
                4. Target Models
              </label>
              <div className="flex flex-wrap gap-3">
                {TARGET_MODELS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => toggleModel(m.id)}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-full border transition-all ${
                      state.targetModels.includes(m.id)
                        ? 'bg-indigo-600 border-indigo-400 text-white'
                        : 'bg-slate-900 border-slate-700 text-slate-400'
                    }`}
                  >
                    <i className={`fas ${m.icon} text-xs`}></i>
                    <span className="text-sm font-medium">{m.name}</span>
                  </button>
                ))}
              </div>
            </Card>

            <button
              onClick={handleStartInterview}
              disabled={state.idea.trim().length < 5}
              className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:from-slate-700 disabled:to-slate-700 disabled:cursor-not-allowed rounded-xl text-white font-bold text-lg shadow-xl transition-all transform hover:scale-[1.01]"
            >
              Start Architecting <i className="fas fa-arrow-right ml-2"></i>
            </button>
          </div>
        </div>
      )}

      {state.step === 'interview' && (
        <div className="max-w-2xl mx-auto animate-in slide-in-from-bottom-8 duration-500">
          <div className="mb-8 flex justify-between items-end">
            <div>
              <h2 className="text-2xl font-bold text-white mb-1">Architecting Your {BLUEPRINT_CONFIGS[state.blueprintType].title}</h2>
              <p className="text-slate-400">Step {state.currentQuestionIndex + 1} of {currentQuestions.length}</p>
            </div>
            <div className="flex space-x-1">
              {currentQuestions.map((_, idx) => (
                <div 
                  key={idx} 
                  className={`h-2 w-8 rounded-full transition-all ${idx <= state.currentQuestionIndex ? 'bg-blue-500' : 'bg-slate-700'}`}
                />
              ))}
            </div>
          </div>

          <Card className="p-8">
            <h3 className="text-xl font-semibold text-white mb-2">
              {currentQuestion.label}
            </h3>
            <p className="text-slate-400 mb-6">
              {currentQuestion.description}
            </p>
            
            {renderInterviewInput(currentQuestion)}

            <div className="flex justify-between items-center">
              <button
                onClick={handlePrevQuestion}
                className="px-6 py-2 text-slate-400 hover:text-white transition-colors"
              >
                <i className="fas fa-chevron-left mr-2"></i> Back
              </button>
              <button
                onClick={handleNextQuestion}
                className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg shadow-lg transition-all"
              >
                {state.currentQuestionIndex === currentQuestions.length - 1 ? 'Finish & Generate' : 'Next Question'}
                {state.currentQuestionIndex !== currentQuestions.length - 1 && <i className="fas fa-chevron-right ml-2"></i>}
              </button>
            </div>
          </Card>
        </div>
      )}

      {state.step === 'generating' && (
        <div className="flex flex-col items-center justify-center py-20 text-center animate-pulse">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-6"></div>
          <h2 className="text-2xl font-bold text-white mb-2">Architecting Your Prompt Spec...</h2>
          <p className="text-slate-400 max-w-sm">
            Gemini 3 Pro is synthesizing requirements, behavior, and output contracts for your specific use case.
          </p>
        </div>
      )}

      {state.step === 'review' && state.specPack && (
        <ResultsPanel 
          specPack={state.specPack} 
          onRefine={handleRefine}
          isRefining={state.isRefining}
          onReset={() => setState(prev => ({ ...prev, step: 'setup', specPack: null }))}
        />
      )}
    </Container>
  );
};

export default App;
