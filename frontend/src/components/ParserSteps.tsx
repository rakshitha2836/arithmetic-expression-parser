// src/components/ParserSteps.tsx
import React, { useEffect } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  FastForward,
  CheckCircle2,
  ListOrdered,
  Layers,
} from 'lucide-react';
import { ParserStep } from '../parser/types';

interface ParserStepsProps {
  steps: ParserStep[];
  currentStepIndex: number;
  setCurrentStepIndex: React.Dispatch<React.SetStateAction<number>>;
  isPlaying: boolean;
  setIsPlaying: (val: boolean) => void;
  speed: 'slow' | 'normal' | 'fast';
  setSpeed: (val: 'slow' | 'normal' | 'fast') => void;
}

export const ParserSteps: React.FC<ParserStepsProps> = ({
  steps,
  currentStepIndex,
  setCurrentStepIndex,
  isPlaying,
  setIsPlaying,
  speed,
  setSpeed,
}) => {
  // Speed mapping in milliseconds
  const speedIntervals = {
    slow: 1400,
    normal: 750,
    fast: 300,
  };

  useEffect(() => {
    let timer: any = null;
    if (isPlaying) {
      timer = setInterval(() => {
        setCurrentStepIndex((prev) => {
          if (prev < steps.length - 1) {
            return prev + 1;
          } else {
            setIsPlaying(false);
            return prev;
          }
        });
      }, speedIntervals[speed]);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isPlaying, speed, steps.length, setCurrentStepIndex, setIsPlaying]);

  if (!steps || steps.length === 0) {
    return (
      <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-8 text-center text-slate-500 font-mono text-sm">
        No parsing steps available. Enter an arithmetic expression and run the parser.
      </div>
    );
  }

  const currentStep = steps[currentStepIndex] || steps[0];
  const progressPercent = Math.round(((currentStepIndex + 1) / steps.length) * 100);

  const handleNext = () => {
    setIsPlaying(false);
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    }
  };

  const handlePrev = () => {
    setIsPlaying(false);
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };

  const handleRestart = () => {
    setIsPlaying(false);
    setCurrentStepIndex(0);
  };

  const handleEnd = () => {
    setIsPlaying(false);
    setCurrentStepIndex(steps.length - 1);
  };

  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-5 space-y-5 shadow-xl">
      
      {/* Controls Bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <ListOrdered className="w-4 h-4 text-indigo-400" />
            <h3 className="text-sm font-bold font-mono uppercase tracking-wide text-white">
              Step-by-Step Simulation Engine
            </h3>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300">
              Step {currentStepIndex + 1} of {steps.length}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Step forward, backward, or auto-play through each recursive descent reduction.
          </p>
        </div>

        {/* Player Media Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Speed Selector */}
          <div className="flex items-center bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs font-mono text-slate-400 mr-1">
            <span className="px-2 text-[10px] uppercase font-bold text-slate-500">Speed:</span>
            {(['slow', 'normal', 'fast'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setSpeed(s)}
                className={`px-2 py-0.5 rounded-md capitalize transition-colors ${
                  speed === s
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'hover:text-slate-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
            <button
              onClick={handleRestart}
              title="First Step"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={handlePrev}
              disabled={currentStepIndex === 0}
              title="Previous Step"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-30 transition-colors"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                if (currentStepIndex >= steps.length - 1) {
                  setCurrentStepIndex(0);
                }
                setIsPlaying(!isPlaying);
              }}
              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow transition-colors"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5 fill-white" /> Pause
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-white" /> Play
                </>
              )}
            </button>
            <button
              onClick={handleNext}
              disabled={currentStepIndex === steps.length - 1}
              title="Next Step"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-30 transition-colors"
            >
              <SkipForward className="w-4 h-4" />
            </button>
            <button
              onClick={handleEnd}
              title="Last Step"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <FastForward className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400">
          <span>Simulation Progress</span>
          <span className="font-bold text-indigo-400">{progressPercent}%</span>
        </div>
        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          ></div>
        </div>
      </div>

      {/* Current Step Spotlight Card */}
      <div className="p-4 rounded-xl bg-[#090D16] border border-indigo-500/30 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-indigo-500/20 text-indigo-400 border border-indigo-500/40">
              STEP {String(currentStep.stepNumber).padStart(2, '0')}
            </span>
            <span className="text-sm font-bold font-mono text-white">
              {currentStep.action}
            </span>
          </div>
          {currentStep.productionRule && (
            <span className="px-2.5 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 font-mono text-xs font-bold">
              {currentStep.productionRule}
            </span>
          )}
        </div>

        <p className="text-xs text-slate-300 leading-relaxed font-mono">
          {currentStep.explanation}
        </p>

        {currentStep.consumedToken && (
          <div className="pt-2 border-t border-slate-800/80 flex items-center gap-2 text-xs font-mono text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>
              Consumed Token: <strong className="text-white">'{currentStep.consumedToken.value}'</strong> ({currentStep.consumedToken.type})
            </span>
          </div>
        )}
      </div>

      {/* Steps Trace Table */}
      <div className="space-y-2">
        <span className="text-xs font-mono uppercase text-slate-400 font-bold block">
          Full Parser Execution Log (Click any row to jump):
        </span>
        <div className="overflow-x-auto rounded-xl border border-slate-800 max-h-[320px] overflow-y-auto no-scrollbar">
          <table className="w-full text-left text-xs font-mono">
            <thead className="sticky top-0 bg-[#0C121E] border-b border-slate-800 text-slate-400">
              <tr>
                <th className="py-2.5 px-3 w-12">#</th>
                <th className="py-2.5 px-3">Parser Action</th>
                <th className="py-2.5 px-3">Grammar Rule</th>
                <th className="py-2.5 px-3">Lookahead</th>
                <th className="py-2.5 px-3">Remaining Input</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {steps.map((st, idx) => {
                const isCurrent = idx === currentStepIndex;
                const isError = st.status === 'REJECTED';

                return (
                  <tr
                    key={st.stepNumber}
                    onClick={() => {
                      setIsPlaying(false);
                      setCurrentStepIndex(idx);
                    }}
                    className={`cursor-pointer transition-colors ${
                      isCurrent
                        ? 'bg-indigo-500/20 font-bold text-white border-l-4 border-indigo-500'
                        : 'hover:bg-slate-800/50 text-slate-300'
                    }`}
                  >
                    <td className="py-2 px-3 text-slate-500">{st.stepNumber}</td>
                    <td className={`py-2 px-3 ${isError ? 'text-rose-400' : 'text-slate-200'}`}>
                      {st.action}
                    </td>
                    <td className="py-2 px-3 text-cyan-400">{st.productionRule || '—'}</td>
                    <td className="py-2 px-3 text-amber-300 font-bold">
                      {st.currentToken ? `${st.currentToken.value}` : '$'}
                    </td>
                    <td className="py-2 px-3 text-slate-400">{st.remainingInput}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
