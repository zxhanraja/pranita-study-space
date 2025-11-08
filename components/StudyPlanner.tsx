import React, { useState, useMemo, useEffect } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import { useToast } from '../contexts/ToastContext';
import { StudyPlan, StudyTask, Subject } from '../types';
import useLocalStorage from '../hooks/useLocalStorage';

const planSchema = {
  type: Type.OBJECT,
  properties: {
    weeklyFocus: {
      type: Type.STRING,
      description: "A short, motivational summary of the week's academic focus for a BAMS student."
    },
    schedule: {
      type: Type.ARRAY,
      description: "An array of 7 daily plan objects, one for each day of the week starting with Monday.",
      items: {
        type: Type.OBJECT,
        properties: {
          day: {
            type: Type.STRING,
            description: "The day of the week (e.g., 'Monday')."
          },
          tasks: {
            type: Type.ARRAY,
            description: "An array of study tasks for the day.",
            items: {
              type: Type.OBJECT,
              properties: {
                time: {
                  type: Type.STRING,
                  description: "The time slot for the task (e.g., '9:00 AM - 11:00 AM')."
                },
                subject: {
                  type: Type.STRING,
                  description: "The BAMS subject to study (e.g., Padartha Vigyan, Kriya Sharir, Sanskrit)."
                },
                topic: {
                  type: Type.STRING,
                  description: "The specific topic, chapter, or concept to cover (e.g., 'Dravya Vigyaniyam', 'Memorize 5 Shlokas')."
                }
              },
              required: ["time", "subject", "topic"]
            }
          }
        },
        required: ["day", "tasks"]
      }
    }
  },
  required: ["weeklyFocus", "schedule"]
};

interface PlannerSetupProps {
    onGenerate: (weak: string, strong: string, completion: number) => void;
    isLoading: boolean;
    subjects: Subject[];
}

const PlannerSetup: React.FC<PlannerSetupProps> = ({ onGenerate, isLoading, subjects }) => {
    const [weakSubjects, setWeakSubjects] = useState<string[]>([]);
    const [strongSubjects, setStrongSubjects] = useState<string[]>([]);
    const [completion, setCompletion] = useState(20);

    useEffect(() => {
        if (subjects.length > 0 && weakSubjects.length === 0) {
            setWeakSubjects([subjects[0].name]);
        }
        if (subjects.length > 1 && strongSubjects.length === 0) {
            setStrongSubjects([subjects[1].name]);
        } else if (subjects.length > 0 && strongSubjects.length === 0) {
            setStrongSubjects([subjects[0].name]);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [subjects]);

    const handleToggleWeakSubject = (subjectName: string) => {
        setWeakSubjects(prev =>
            prev.includes(subjectName)
                ? prev.filter(s => s !== subjectName)
                : [...prev, subjectName]
        );
    };

    const handleToggleStrongSubject = (subjectName: string) => {
        setStrongSubjects(prev =>
            prev.includes(subjectName)
                ? prev.filter(s => s !== subjectName)
                : [...prev, subjectName]
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (weakSubjects.length === 0 || strongSubjects.length === 0) {
            alert('Please select at least one weak and one strong subject.');
            return;
        }
        onGenerate(weakSubjects.join(', '), strongSubjects.join(', '), completion);
    }
    
    return (
        <div className="max-w-2xl mx-auto bg-white/5 backdrop-blur-md border border-white/10 p-8 rounded-xl shadow-lg animate-modal-in">
            <h2 className="text-3xl font-bold text-brand-text-primary mb-2">Create Your BAMS Study Plan</h2>
            <p className="text-brand-text-secondary mb-6">Tell me about your BAMS preparation, and I'll generate a personalized weekly plan to help you excel.</p>
            <form onSubmit={handleSubmit} className="space-y-6">
                 <div>
                    <label className="block text-sm font-medium text-brand-text-secondary mb-2">Weak Subjects/Topics</label>
                    <div className="flex flex-wrap gap-2 p-2 bg-black/20 border border-white/10 rounded-lg min-h-[48px]">
                        {subjects.length > 0 ? (
                            subjects.map(subject => (
                                <button
                                    type="button"
                                    key={subject.id}
                                    onClick={() => handleToggleWeakSubject(subject.name)}
                                    className={`px-3 py-1.5 rounded-md text-sm font-semibold transition-colors duration-200 ${
                                        weakSubjects.includes(subject.name) 
                                            ? 'bg-brand-accent text-black shadow-md' 
                                            : 'bg-white/10 text-brand-text-primary hover:bg-white/20'
                                    }`}
                                >
                                    {subject.name}
                                </button>
                            ))
                        ) : (
                            <p className="text-brand-text-secondary text-sm p-1">Please add subjects first in other sections.</p>
                        )}
                    </div>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-brand-text-secondary mb-2">Strong Subjects/Topics</label>
                    <div className="flex flex-wrap gap-2 p-2 bg-black/20 border border-white/10 rounded-lg min-h-[48px]">
                        {subjects.length > 0 ? (
                            subjects.map(subject => (
                                <button
                                    type="button"
                                    key={subject.id}
                                    onClick={() => handleToggleStrongSubject(subject.name)}
                                    className={`px-3 py-1.5 rounded-md text-sm font-semibold transition-colors duration-200 ${
                                        strongSubjects.includes(subject.name) 
                                            ? 'bg-brand-accent text-black shadow-md' 
                                            : 'bg-white/10 text-brand-text-primary hover:bg-white/20'
                                    }`}
                                >
                                    {subject.name}
                                </button>
                            ))
                         ) : (
                            <p className="text-brand-text-secondary text-sm p-1">Please add subjects first in other sections.</p>
                        )}
                    </div>
                </div>
                <div>
                    <label htmlFor="completion" className="block text-sm font-medium text-brand-text-secondary mb-1">Syllabus Completion: <span className="font-bold text-brand-accent">{completion}%</span></label>
                    <input type="range" id="completion" min="0" max="100" value={completion} onChange={e => setCompletion(Number(e.target.value))} className="w-full h-2 bg-black/20 rounded-lg appearance-none cursor-pointer accent-brand-accent" />
                </div>
                 <button
                    type="submit"
                    disabled={isLoading || subjects.length === 0}
                    className="w-full bg-brand-accent text-black font-bold py-3 rounded-lg hover:bg-yellow-300 transition-colors disabled:bg-white/10 disabled:text-zinc-500 disabled:cursor-not-allowed flex items-center justify-center"
                >
                    {isLoading ? (
                        <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                            Generating...
                        </>
                    ) : (
                         subjects.length === 0 ? 'Add Subjects First' : 'Generate My Plan'
                    )}
                </button>
            </form>
        </div>
    );
}

const PlanDisplay: React.FC<{ plan: StudyPlan; onRegenerate: () => void; }> = ({ plan, onRegenerate }) => {
    const [completedTasks, setCompletedTasks] = useLocalStorage<string[]>('completedStudyTasks', []);
    const [activeDay, setActiveDay] = useState(plan.schedule[0]?.day || 'Monday');

    const allTasks = useMemo(() => plan.schedule.flatMap(day => day.tasks), [plan]);

    const progress = useMemo(() => {
        if (allTasks.length === 0) return 0;
        const completedCount = allTasks.filter(task => completedTasks.includes(task.id)).length;
        return Math.round((completedCount / allTasks.length) * 100);
    }, [allTasks, completedTasks]);
    
    const handleTaskToggle = (taskId: string) => {
        setCompletedTasks(prev => 
            prev.includes(taskId) ? prev.filter(id => id !== taskId) : [...prev, taskId]
        );
    }
    
    const dailyPlan = plan.schedule.find(d => d.day === activeDay);

    return (
        <div className="space-y-8 animate-modal-in">
            <div className="bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-xl shadow-lg">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-4 gap-4">
                    <div>
                        <h2 className="text-2xl font-bold">Your Weekly Plan</h2>
                        <p className="text-brand-accent font-semibold">{plan.weeklyFocus}</p>
                    </div>
                     <button onClick={onRegenerate} className="bg-white/10 text-white font-semibold py-2 px-4 rounded-lg hover:bg-white/20 transition-colors self-start sm:self-center">
                        New Plan
                    </button>
                </div>
                <div>
                    <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium text-brand-text-secondary">Weekly Progress</span>
                        <span className="text-sm font-medium text-brand-accent">{progress}%</span>
                    </div>
                    <div className="w-full bg-black/20 rounded-full h-2.5">
                        <div className="bg-brand-accent h-2.5 rounded-full" style={{ width: `${progress}%`, transition: 'width 0.5s ease-in-out' }}></div>
                    </div>
                </div>
            </div>
            
            <div className="bg-white/5 backdrop-blur-md border border-white/10 p-2 sm:p-4 rounded-xl shadow-lg">
                {/* Day Tabs */}
                <div className="flex flex-wrap sm:flex-nowrap space-x-1 bg-black/20 p-1.5 rounded-xl mb-4">
                    {plan.schedule.map(dayPlan => (
                        <button
                            key={dayPlan.day}
                            onClick={() => setActiveDay(dayPlan.day)}
                            className={`w-full text-center px-3 py-2.5 rounded-lg font-semibold transition-colors duration-300 text-sm ${
                                activeDay === dayPlan.day
                                    ? 'bg-brand-accent text-black font-bold'
                                    : 'text-brand-text-secondary hover:bg-white/10'
                            }`}
                        >
                            {dayPlan.day}
                        </button>
                    ))}
                </div>

                {/* Tasks for active day */}
                <div className="p-4 min-h-[200px]">
                    {dailyPlan && dailyPlan.tasks.length > 0 ? (
                        <ul className="space-y-4">
                            {dailyPlan.tasks.map(task => (
                                <li key={task.id} className="flex items-start bg-black/20 p-3 rounded-lg">
                                    <input
                                        type="checkbox"
                                        id={task.id}
                                        checked={completedTasks.includes(task.id)}
                                        onChange={() => handleTaskToggle(task.id)}
                                        className="mt-1.5 h-5 w-5 rounded border-gray-300 text-brand-accent focus:ring-brand-accent flex-shrink-0"
                                    />
                                    <label htmlFor={task.id} className="ml-4 text-sm">
                                        <p className={`font-semibold ${completedTasks.includes(task.id) ? 'line-through text-brand-text-secondary' : 'text-brand-text-primary'}`}>{task.subject}: {task.topic}</p>
                                        <p className="text-brand-text-secondary">{task.time}</p>
                                    </label>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="flex items-center justify-center h-full text-brand-text-secondary">
                           <p>No tasks scheduled for {activeDay}. Enjoy your break!</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

interface StudyPlannerProps {
    subjects: Subject[];
}

const StudyPlanner: React.FC<StudyPlannerProps> = ({ subjects }) => {
  const [studyPlan, setStudyPlan] = useLocalStorage<StudyPlan | null>('studyPlan', null);
  const [isLoading, setIsLoading] = useState(false);
  const { addToast } = useToast();

  const handleGeneratePlan = async (weak: string, strong: string, completion: number) => {
    setIsLoading(true);
    try {
      if (!process.env.API_KEY) throw new Error("API key is missing.");
      
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `
        A first-year BAMS (Ayurveda) student has the following profile:
        - Weak areas: ${weak}
        - Strong areas: ${strong}
        - Syllabus completion: ${completion}%

        Generate a balanced and effective 7-day study plan. The plan should prioritize weak areas but also include revision of strong topics and shloka memorization. Make it realistic for a college student and include short breaks.
      `;
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: planSchema,
          systemInstruction: "You are an expert academic counselor for students pursuing BAMS in India. Create personalized, effective, and motivational weekly study plans in JSON format based on the user's profile."
        }
      });
      
      const planJson = JSON.parse(response.text);

      // Add unique IDs to each task for tracking
      let taskIdCounter = 0;
      planJson.schedule.forEach((day: any) => {
          day.tasks.forEach((task: any) => {
              task.id = `task-${Date.now()}-${taskIdCounter++}`;
          });
      });

      setStudyPlan(planJson);
      addToast('Your study plan has been generated!', 'success');

    } catch (err) {
        console.error(err);
        let userFriendlyError = 'Failed to generate study plan. Please try again.';
        const errorMessage = err instanceof Error ? err.message : JSON.stringify(err);

        if (errorMessage.includes('403') && (errorMessage.includes('leaked') || errorMessage.includes('PERMISSION_DENIED'))) {
            userFriendlyError = 'Your API Key was blocked for security reasons. Please generate a new key from Google AI Studio and update your app settings.';
        } else if (errorMessage.includes('API key not valid')) {
            userFriendlyError = 'Your API Key is not valid. Please check it and try again.';
        }
        addToast(userFriendlyError, 'error');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleRegenerate = () => {
      setStudyPlan(null);
  }

  return (
    <div className="p-4 sm:p-8">
        {studyPlan ? (
            <PlanDisplay plan={studyPlan} onRegenerate={handleRegenerate} />
        ) : (
            <PlannerSetup subjects={subjects} onGenerate={handleGeneratePlan} isLoading={isLoading} />
        )}
    </div>
  );
};

export default StudyPlanner;