
import React, { useState, useEffect } from 'react';

interface PomodoroTimerPageProps {
    timeLeft: number;
    isRunning: boolean;
    mode: 'work' | 'break';
    workDuration: number;
    breakDuration: number;
    onStartPause: () => void;
    onReset: () => void;
    onUpdateDurations: (newWork: number, newBreak: number) => void;
}

const PomodoroTimerPage: React.FC<PomodoroTimerPageProps> = ({
    timeLeft,
    isRunning,
    mode,
    workDuration,
    breakDuration,
    onStartPause,
    onReset,
    onUpdateDurations,
}) => {
  const [workInput, setWorkInput] = useState(workDuration);
  const [breakInput, setBreakInput] = useState(breakDuration);

  useEffect(() => {
    setWorkInput(workDuration);
    setBreakInput(breakDuration);
  }, [workDuration, breakDuration]);

  const handleWorkDurationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newWork = Math.max(1, Number(e.target.value));
      setWorkInput(newWork);
      onUpdateDurations(newWork, breakDuration);
  };

  const handleBreakDurationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newBreak = Math.max(1, Number(e.target.value));
      setBreakInput(newBreak);
      onUpdateDurations(workDuration, newBreak);
  };
  
  const totalDuration = (mode === 'work' ? workDuration : breakDuration) * 60;
  const progress = totalDuration > 0 ? ((totalDuration - timeLeft) / totalDuration) * 100 : 0;
  const minutes = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const seconds = String(timeLeft % 60).padStart(2, '0');
  
  useEffect(() => {
      document.title = `${minutes}:${seconds} - ${mode === 'work' ? 'Time to Focus!' : 'Take a Break'}`;
  }, [minutes, seconds, mode]);

  return (
    <div className="flex flex-col items-center justify-center h-full p-4">
      <div className="w-full max-w-md bg-white/5 backdrop-blur-md border border-white/10 p-8 rounded-2xl shadow-2xl text-center">
        <div className="relative w-64 h-64 mx-auto mb-8">
            <svg className="w-full h-full" viewBox="0 0 100 100">
                {/* Background circle */}
                <circle
                    className="text-white/10"
                    strokeWidth="7"
                    stroke="currentColor"
                    fill="transparent"
                    r="45"
                    cx="50"
                    cy="50"
                />
                {/* Progress circle */}
                <circle
                    className="text-brand-accent"
                    strokeWidth="7"
                    strokeDasharray={2 * Math.PI * 45}
                    strokeDashoffset={(2 * Math.PI * 45) - (progress / 100) * (2 * Math.PI * 45)}
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="transparent"
                    r="45"
                    cx="50"
                    cy="50"
                    transform="rotate(-90 50 50)"
                    style={{ transition: 'stroke-dashoffset 1s linear' }}
                />
            </svg>
             <div className="absolute inset-0 flex flex-col items-center justify-center">
                <h2 className="text-6xl font-bold tabular-nums">{minutes}:{seconds}</h2>
                <p className="text-lg uppercase tracking-widest text-brand-text-secondary">{mode === 'work' ? 'Time to Focus' : 'Take a Break'}</p>
            </div>
        </div>

        <div className="flex justify-center gap-4 mb-8">
            <button
                onClick={onStartPause}
                className="bg-brand-accent text-black font-bold py-3 px-12 rounded-lg text-xl uppercase tracking-wider hover:bg-yellow-300 transition-transform transform hover:scale-105"
            >
                {isRunning ? 'Pause' : 'Start'}
            </button>
             <button
                onClick={onReset}
                className="bg-white/10 text-brand-text-primary font-bold py-3 px-8 rounded-lg uppercase tracking-wider hover:bg-white/20 transition-transform transform hover:scale-105"
            >
                Reset
            </button>
        </div>

        <div className="flex justify-around items-center border-t border-white/10 pt-6">
            <div>
                <label htmlFor="work-duration" className="block text-sm font-medium text-brand-text-secondary">Work (min)</label>
                <input type="number" id="work-duration" value={workInput} onChange={handleWorkDurationChange} className="w-24 bg-white/5 border border-white/10 text-center p-2 rounded-md mt-1" disabled={isRunning} />
            </div>
             <div>
                <label htmlFor="break-duration" className="block text-sm font-medium text-brand-text-secondary">Break (min)</label>
                <input type="number" id="break-duration" value={breakInput} onChange={handleBreakDurationChange} className="w-24 bg-white/5 border border-white/10 text-center p-2 rounded-md mt-1" disabled={isRunning} />
            </div>
        </div>
      </div>
    </div>
  );
};

export default PomodoroTimerPage;