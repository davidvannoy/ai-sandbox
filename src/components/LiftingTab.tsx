import React, { useState } from 'react';
import { Dumbbell, Trophy, Calculator, Flame, Plus, Award, Zap } from 'lucide-react';

interface LiftingTabProps {
  liftingMaxes: Record<string, number>;
  onUpdateMax: (exercise: string, weight: number) => void;
  userWeight?: number;
}

export const LiftingTab: React.FC<LiftingTabProps> = ({
  liftingMaxes,
  onUpdateMax,
  userWeight = 180
}) => {
  // 1RM Calculator State
  const [calcWeight, setCalcWeight] = useState<number | ''>(225);
  const [calcReps, setCalcReps] = useState<number>(5);

  // New custom exercise state
  const [newExerciseName, setNewExerciseName] = useState('');
  const [newExerciseWeight, setNewExerciseWeight] = useState('');

  // Big 3 default exercises
  const big3Exercises = ['Bench Press', 'Squat', 'Deadlift'];

  const benchMax = liftingMaxes['Bench Press'] || 0;
  const squatMax = liftingMaxes['Squat'] || 0;
  const deadliftMax = liftingMaxes['Deadlift'] || 0;

  const big3Total = benchMax + squatMax + deadliftMax;

  // Epley 1RM Formula: W * (1 + r/30)
  const weightNum = typeof calcWeight === 'number' ? calcWeight : 0;
  const estimated1RM = Math.round(weightNum * (1 + calcReps / 30));

  // Percentages table
  const percentages = [
    { pct: 100, label: '1RM (Max)', weight: estimated1RM },
    { pct: 95, label: 'Heavy Double / Triple', weight: Math.round(estimated1RM * 0.95) },
    { pct: 90, label: 'Heavy Strength (3-5 Reps)', weight: Math.round(estimated1RM * 0.90) },
    { pct: 85, label: 'Hypertrophy (5-8 Reps)', weight: Math.round(estimated1RM * 0.85) },
    { pct: 80, label: 'Volume (8-10 Reps)', weight: Math.round(estimated1RM * 0.80) },
    { pct: 75, label: 'Endurance (10-12 Reps)', weight: Math.round(estimated1RM * 0.75) },
  ];

  // Strength Level classification based on bodyweight ratio
  const getStrengthBadge = (total: number, bw: number) => {
    if (total === 0) return { label: 'Unranked', color: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400' };
    const ratio = total / (bw || 180);
    if (ratio >= 6.0) return { label: 'Elite Powerlifter', color: 'bg-purple-500/20 text-purple-400 border border-purple-500/30' };
    if (ratio >= 4.5) return { label: 'Advanced Lifter', color: 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' };
    if (ratio >= 3.0) return { label: 'Intermediate Lifter', color: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' };
    return { label: 'Novice Lifter', color: 'bg-amber-500/20 text-amber-400 border border-amber-500/30' };
  };

  const strengthBadge = getStrengthBadge(big3Total, userWeight);

  const handleAddCustomPR = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExerciseName || !newExerciseWeight) return;
    onUpdateMax(newExerciseName, parseFloat(newExerciseWeight));
    setNewExerciseName('');
    setNewExerciseWeight('');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm dark:shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Dumbbell className="w-6 h-6 text-accent" />
            <h1 className="text-xl font-black tracking-wider text-slate-900 dark:text-white uppercase">Strength & Lifting Maxes</h1>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
            Track your 1RM personal records, calculate training maxes, and sync with your AI Coach.
          </p>
        </div>

        {/* Big 3 Club Total Badge */}
        <div className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 p-3.5 rounded-xl flex items-center gap-4 shrink-0">
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">1,000 LB Club Total</div>
            <div className="text-2xl font-black text-accent tracking-tight">{big3Total} <span className="text-xs text-slate-400">lbs</span></div>
          </div>
          <div className={`text-xs px-2.5 py-1 rounded-full font-black uppercase ${strengthBadge.color}`}>
            {strengthBadge.label}
          </div>
        </div>
      </div>

      {/* The Big 3 PR Cards Grid */}
      <div className="space-y-3">
        <h2 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-400" />
          The Big 3 Lifts
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {big3Exercises.map(exercise => {
            const currentMax = liftingMaxes[exercise] || 0;
            return (
              <div key={exercise} className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-3 shadow-sm hover:border-accent/50 transition-all">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-black uppercase text-slate-700 dark:text-slate-200 tracking-wider">{exercise}</span>
                  <Flame className="w-4 h-4 text-amber-500" />
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{currentMax}</span>
                  <span className="text-xs text-slate-400 font-bold">lbs max</span>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-2">
                  <input
                    type="number"
                    placeholder="New Max"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-800 dark:text-white font-bold outline-none focus:border-accent"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const val = parseFloat((e.target as HTMLInputElement).value);
                        if (!isNaN(val) && val > 0) {
                          onUpdateMax(exercise, val);
                          (e.target as HTMLInputElement).value = '';
                        }
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      const input = (e.currentTarget.previousElementSibling as HTMLInputElement);
                      if (input) {
                        const val = parseFloat(input.value);
                        if (!isNaN(val) && val > 0) {
                          onUpdateMax(exercise, val);
                          input.value = '';
                        }
                      }
                    }}
                    className="px-3 py-1 bg-accent bg-accent-hover text-white text-xs font-black rounded-lg transition-colors shrink-0"
                  >
                    Save
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Additional Custom PRs & Add Form */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Custom Exercises List */}
        <div className="md:col-span-2 p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4 shadow-sm">
          <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-black uppercase text-slate-800 dark:text-white tracking-wider flex items-center gap-2">
              <Award className="w-4 h-4 text-accent" />
              All Personal Records (PRs)
            </h3>
            <span className="text-xs text-slate-400 font-bold">{Object.keys(liftingMaxes).length} Recorded</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
            {Object.entries(liftingMaxes).map(([exercise, max]) => (
              <div key={exercise} className="p-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 rounded-xl flex justify-between items-center">
                <div>
                  <div className="text-xs font-extrabold text-slate-800 dark:text-slate-100">{exercise}</div>
                  <div className="text-[10px] text-slate-400 font-semibold uppercase">1-Rep Max</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-black text-accent">{max} lbs</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Add Custom PR Form */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4 shadow-sm">
          <h3 className="text-sm font-black uppercase text-slate-800 dark:text-white tracking-wider flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Plus className="w-4 h-4 text-accent" />
            Add / Update Lift Max
          </h3>

          <form onSubmit={handleAddCustomPR} className="space-y-3">
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Exercise Name</label>
              <input
                type="text"
                placeholder="e.g. Incline DB Press"
                value={newExerciseName}
                onChange={(e) => setNewExerciseName(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-xs text-slate-800 dark:text-white font-semibold outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Max Weight (lbs)</label>
              <input
                type="number"
                placeholder="e.g. 100"
                value={newExerciseWeight}
                onChange={(e) => setNewExerciseWeight(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-xs text-slate-800 dark:text-white font-semibold outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-accent bg-accent-hover text-white font-black text-xs uppercase tracking-wider rounded-lg transition-all shadow-sm flex items-center justify-center gap-1.5"
            >
              <Zap className="w-3.5 h-3.5" />
              Save PR
            </button>
          </form>
        </div>
      </div>

      {/* 1RM Interactive Calculator */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-6 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <Calculator className="w-5 h-5 text-accent" />
          <div>
            <h3 className="text-sm font-black uppercase text-slate-800 dark:text-white tracking-wider">1-Rep Max (1RM) Calculator</h3>
            <p className="text-xs text-slate-400">Estimate your 1RM and percentage training zones based on your working sets.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Controls */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">Working Weight (lbs)</label>
              <input
                type="number"
                value={calcWeight}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '') {
                    setCalcWeight('');
                  } else {
                    const parsed = parseFloat(val);
                    setCalcWeight(isNaN(parsed) ? '' : parsed);
                  }
                }}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2.5 text-sm font-black text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">Reps Performed ({calcReps})</label>
              <input
                type="range"
                min="1"
                max="12"
                value={calcReps}
                onChange={(e) => setCalcReps(parseInt(e.target.value))}
                className="w-full cursor-pointer accent-cyan-500"
                style={{ accentColor: 'var(--accent-color)' }}
              />
            </div>

            <div className="p-4 bg-accent-soft border border-accent-soft rounded-xl text-center">
              <div className="text-[10px] font-black uppercase tracking-wider text-accent">Estimated 1RM</div>
              <div className="text-4xl font-black text-accent tracking-tight">{estimated1RM} <span className="text-sm">lbs</span></div>
            </div>
          </div>

          {/* Training Zones Table */}
          <div className="md:col-span-2 space-y-2">
            <h4 className="text-xs font-extrabold uppercase text-slate-500 dark:text-slate-400">Calculated Training Max Zones</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {percentages.map(p => (
                <div key={p.pct} className="p-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 rounded-lg flex justify-between items-center">
                  <div>
                    <span className="text-xs font-black text-accent mr-2">{p.pct}%</span>
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{p.label}</span>
                  </div>
                  <span className="text-sm font-black text-slate-900 dark:text-white">{p.weight} lbs</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
