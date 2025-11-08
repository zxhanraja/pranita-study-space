

import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import ToDoList from './components/ToDoList';
import SubjectNotes from './components/SubjectNotes';
import ResourceHub from './components/ResourceHub';
import ExamTracker from './components/ExamTracker';
import PomodoroTimerPage from './components/PomodoroTimerPage';
import DoubtSolver from './components/DoubtSolver';
import DailyChallenge from './components/DailyChallenge';
import StudyPlanner from './components/StudyPlanner';
import Chatbot from './components/Chatbot';
import { Page, Subject, Task, Note, Exam, TaskStatus, GamificationStats, Resource } from './types';
import * as supabaseService from './services/supabaseService';
import { ToastProvider, useToast } from './contexts/ToastContext';
import useLocalStorage from './hooks/useLocalStorage';

const AppContent: React.FC = () => {
    const [activePage, setActivePage] = useState<Page>(Page.Dashboard);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [notes, setNotes] = useState<Note[]>([]);
    const [resources, setResources] = useState<Resource[]>([]);
    const [exams, setExams] = useState<Exam[]>([]);
    const [appState, setAppState] = useState<'loading' | 'loaded' | 'error'>('loading');
    const [isDailyChallengeOpen, setIsDailyChallengeOpen] = useState(false);
    
    const [gamificationStats, setGamificationStats] = useState<GamificationStats | null>(null);

    // --- Global Timer State ---
    const [workDuration, setWorkDuration] = useLocalStorage('pranita-timer-work', 25);
    const [breakDuration, setBreakDuration] = useLocalStorage('pranita-timer-break', 5);
    const [timerMode, setTimerMode] = useLocalStorage<'work' | 'break'>('pranita-timer-mode', 'work');
    const [isTimerRunning, setIsTimerRunning] = useState(false);
    const [timerEndTime, setTimerEndTime] = useLocalStorage<number | null>('pranita-timer-endTime', null);
    const [timeLeft, setTimeLeft] = useState(workDuration * 60);


    const { addToast } = useToast();
    const isApiKeyMissing = !process.env.API_KEY;

    // --- Main Timer Logic ---
    useEffect(() => {
        let interval: number | null = null;

        if (isTimerRunning && timerEndTime) {
            interval = window.setInterval(() => {
                const remaining = Math.round((timerEndTime - Date.now()) / 1000);
                if (remaining >= 0) {
                    setTimeLeft(remaining);
                } else {
                    const nextMode = timerMode === 'work' ? 'break' : 'work';
                    if ('Notification' in window) {
                        new Notification(`Pranita's Timer`, { body: `Time for your ${nextMode} session!` });
                    }
                    setTimerMode(nextMode);
                    setIsTimerRunning(false);
                    setTimerEndTime(null);
                    setTimeLeft(nextMode === 'work' ? workDuration * 60 : breakDuration * 60);
                }
            }, 1000);
        }

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [isTimerRunning, timerEndTime, timerMode, workDuration, breakDuration, setTimerMode]);

    // Effect to sync timer state from localStorage on app load
    useEffect(() => {
        if (isTimerRunning && timerEndTime) {
            const remaining = Math.round((timerEndTime - Date.now()) / 1000);
            if (remaining > 0) {
                setTimeLeft(remaining);
            } else {
                setIsTimerRunning(false);
                setTimerEndTime(null);
                setTimeLeft(timerMode === 'work' ? workDuration * 60 : breakDuration * 60);
            }
        } else {
            setTimeLeft(timerMode === 'work' ? workDuration * 60 : breakDuration * 60);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // Run only on mount

    const handleTimerStartPause = () => {
        if (isTimerRunning) {
            setIsTimerRunning(false);
            // timerEndTime is preserved in localStorage to allow resuming
        } else {
            const currentDuration = timerMode === 'work' ? workDuration : breakDuration;
            const endTime = Date.now() + timeLeft * 1000;
            // if timeLeft is already the full duration, use that, otherwise use timeLeft
            const finalEndTime = timeLeft === currentDuration * 60 ? Date.now() + currentDuration * 60 * 1000 : endTime;
            setTimerEndTime(finalEndTime);
            setIsTimerRunning(true);
        }
    };

    const handleTimerReset = () => {
        setIsTimerRunning(false);
        setTimerEndTime(null);
        setTimerMode('work');
        setTimeLeft(workDuration * 60);
    };

    const handleUpdateDurations = (newWork: number, newBreak: number) => {
        setWorkDuration(newWork);
        setBreakDuration(newBreak);
        if (!isTimerRunning) {
            const newTimeLeft = timerMode === 'work' ? newWork * 60 : newBreak * 60;
            setTimeLeft(newTimeLeft);
            setTimerEndTime(null);
        }
    };

    const handleDashboardDurationChange = (newWorkDuration: number) => {
        setWorkDuration(newWorkDuration);
        if (!isTimerRunning && timerMode === 'work') {
            setTimeLeft(newWorkDuration * 60);
            setTimerEndTime(null);
        }
    };


    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const [
                    subjectsData, tasksData, notesData, examsData, 
                    resourcesData
                ] = await Promise.all([
                    supabaseService.getCollection<Subject>('subjects'),
                    supabaseService.getCollection<Task>('tasks'),
                    supabaseService.getCollection<Note>('notes'),
                    supabaseService.getCollection<Exam>('exams'),
                    supabaseService.getCollection<Resource>('resources'),
                ]);

                setSubjects(subjectsData);
                setTasks(tasksData);
                setNotes(notesData);
                setExams(examsData);
                setResources(resourcesData);

                let gStatsData = await supabaseService.getGamificationStats();

                if (!gStatsData) {
                    addToast("Welcome! Creating your profile...", 'info');
                    gStatsData = await supabaseService.createGamificationStats();
                }

                setGamificationStats(gStatsData);
                setAppState('loaded');

            } catch (error) {
                console.error("Failed to fetch initial data:", error);
                addToast('Failed to load your data. Please check your connection and refresh.', 'error');
                setAppState('error');
            }
        };

        fetchInitialData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    
    useEffect(() => {
        if (appState !== 'loading') {
            const preloader = document.getElementById('preloader');
            if (preloader) {
                preloader.style.opacity = '0';
                setTimeout(() => {
                    preloader.style.display = 'none';
                }, 500); // Match CSS transition duration
            }
        }
    }, [appState]);


    // --- CRUD Handlers ---
    const handleAddSubject = useCallback(async (name: string, color: string) => {
        try {
            const newSubject = await supabaseService.addDocument<Subject>('subjects', { name, color });
            setSubjects(prev => [newSubject, ...prev]);
            addToast('Subject added!', 'success');
        } catch (error) {
            addToast('Failed to add subject.', 'error');
        }
    }, [addToast]);

    const handleDeleteSubject = useCallback(async (id: string) => {
        try {
            await supabaseService.deleteDocument('subjects', id);
            setSubjects(prev => prev.filter(s => s.id !== id));
            addToast('Subject deleted.', 'success');
        } catch (error) {
            addToast('Failed to delete subject.', 'error');
        }
    }, [addToast]);

    const handleAddTask = useCallback(async (text: string, subjectId: string, dueDate?: string, dueTime?: string, reminderSet?: boolean): Promise<Task | undefined> => {
        try {
            const newTaskData = { text, subjectId, dueDate, dueTime, status: TaskStatus.ToDo, isCompleted: false, reminderSet };
            Object.keys(newTaskData).forEach(key => (newTaskData as any)[key] === undefined && delete (newTaskData as any)[key]);
            
            const newTask = await supabaseService.addDocument<Task>('tasks', newTaskData as Omit<Task, 'id'>);
            setTasks(prev => [newTask, ...prev]);
            addToast('Task added successfully!', 'success');
            return newTask;
        } catch (error) {
            addToast('Failed to add task.', 'error');
            return undefined;
        }
    }, [addToast]);

    const handleUpdateTask = useCallback(async (id: string, updates: Partial<Task>) => {
        try {
            const originalTask = tasks.find(t => t.id === id);
            const updatedTask = await supabaseService.updateDocument<Task>('tasks', id, updates);
            setTasks(prev => prev.map(t => t.id === id ? updatedTask : t));
            addToast('Task updated!', 'success');

            if (updates.isCompleted && !originalTask?.isCompleted && gamificationStats) {
                const newStats = {
                    ...gamificationStats,
                    tasksCompleted: gamificationStats.tasksCompleted + 1,
                };
                setGamificationStats(newStats); // Optimistic update
                try {
                    await supabaseService.updateGamificationStats({
                        tasksCompleted: newStats.tasksCompleted,
                    });
                } catch (error) {
                    addToast('Failed to save your progress.', 'error');
                    // Optionally revert state here
                }
            }
        } catch (error) {
            addToast('Failed to update task.', 'error');
        }
    }, [addToast, tasks, gamificationStats]);

    const handleDeleteTask = useCallback(async (id: string) => {
        try {
            await supabaseService.deleteDocument('tasks', id);
            setTasks(prev => prev.filter(t => t.id !== id));
            addToast('Task deleted.', 'success');
        } catch (error) {
            addToast('Failed to delete task.', 'error');
        }
    }, [addToast]);
    
    const handleAddNote = useCallback(async (title: string, content: string, subjectId: string): Promise<Note | undefined> => {
        try {
            const newNote = await supabaseService.addDocument<Note>('notes', { title, content, subjectId });
            setNotes(prev => [newNote, ...prev]);
            addToast('Note added!', 'success');
            return newNote;
        } catch (error) {
            addToast('Failed to add note.', 'error');
            return undefined;
        }
    }, [addToast]);

    const handleUpdateNote = useCallback(async (id: string, updates: Partial<Note>) => {
        try {
            const updatedNote = await supabaseService.updateDocument<Note>('notes', id, updates);
            setNotes(prev => prev.map(n => n.id === id ? updatedNote : n));
            addToast('Note saved successfully!', 'success');
        } catch (error) {
            addToast('Failed to save note.', 'error');
        }
    }, [addToast]);
    
    const handleDeleteNote = useCallback(async (id: string) => {
        try {
            await supabaseService.deleteDocument('notes', id);
            setNotes(prev => prev.filter(n => n.id !== id));
            addToast('Note deleted.', 'success');
        } catch (error) {
            addToast('Failed to delete note.', 'error');
        }
    }, [addToast]);

    const handleAddResource = useCallback(async (title: string, subjectId: string, file: File) => {
        try {
            const { publicUrl, path } = await supabaseService.uploadFile(file);
            const newResource = await supabaseService.addDocument<Resource>('resources', { title, subjectId, fileUrl: publicUrl, filePath: path });
            setResources(prev => [newResource, ...prev]);
            addToast('Resource added!', 'success');
        } catch (error) {
            addToast('Failed to add resource.', 'error');
        }
    }, [addToast]);

    const handleDeleteResource = useCallback(async (resource: Resource) => {
        try {
            await supabaseService.deleteFile(resource.filePath);
            await supabaseService.deleteDocument('resources', resource.id);
            setResources(prev => prev.filter(r => r.id !== resource.id));
            addToast('Resource deleted.', 'success');
        } catch (error) {
            addToast('Failed to delete resource.', 'error');
        }
    }, [addToast]);

    const handleAddExam = useCallback(async (title: string, subjectId: string, date: string) => {
        try {
            const newExam = await supabaseService.addDocument<Exam>('exams', { title, subjectId, date });
            setExams(prev => [newExam, ...prev].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
            addToast('Exam added!', 'success');
        } catch (error) {
            addToast('Failed to add exam.', 'error');
        }
    }, [addToast]);

    const handleUpdateExam = useCallback(async (id: string, updates: Partial<Exam>) => {
        try {
            const updatedExam = await supabaseService.updateDocument<Exam>('exams', id, updates);
            setExams(prev => prev.map(e => e.id === id ? updatedExam : e).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
            addToast('Exam updated!', 'success');
        } catch (error) {
            addToast('Failed to update exam.', 'error');
        }
    }, [addToast]);

    const handleDeleteExam = useCallback(async (id: string) => {
        try {
            await supabaseService.deleteDocument('exams', id);
            setExams(prev => prev.filter(e => e.id !== id));
            addToast('Exam deleted.', 'success');
        } catch (error) {
            addToast('Failed to delete exam.', 'error');
        }
    }, [addToast]);

    const handleProfilePicChange = async (file: File) => {
        if (!gamificationStats) return;
        try {
            const { publicUrl } = await supabaseService.uploadAvatar(file);
            const updatedStats = await supabaseService.updateGamificationStats({ avatar_url: publicUrl });
            setGamificationStats(updatedStats);
            addToast('Profile picture updated!', 'success');
        } catch (error) {
            addToast('Failed to update profile picture.', 'error');
            console.error(error);
        }
    };

    const handleNameChange = async (newName: string) => {
        if (!gamificationStats || newName === gamificationStats.name) return;
        try {
            const updatedStats = await supabaseService.updateGamificationStats({ name: newName });
            setGamificationStats(updatedStats);
            addToast('Name updated successfully!', 'success');
        } catch (error) {
            addToast('Failed to update name.', 'error');
            console.error(error);
        }
    };


    const renderPage = () => {
        if (appState === 'loading') {
            return null; // Render nothing while the preloader is visible
        }
        if (appState === 'error') {
            return <div className="p-8 text-center text-red-400">
                <h2 className="text-2xl font-bold">Oops! Something went wrong.</h2>
                <p>Could not load your data. Please check your internet connection and try refreshing the page.</p>
            </div>
        }
        if (!gamificationStats) {
             return null; // Should not happen if logic is correct, but a safe fallback
        }

        const name = gamificationStats.name || 'Pranita';

        switch (activePage) {
            case Page.Dashboard:
                return <Dashboard
                    name={name}
                    subjects={subjects}
                    tasks={tasks}
                    exams={exams}
                    setActivePage={setActivePage}
                    onStartDailyChallenge={() => setIsDailyChallengeOpen(true)}
                    timerProps={{
                        timeLeft,
                        isRunning: isTimerRunning,
                        duration: workDuration,
                        onStartPause: handleTimerStartPause,
                        onReset: handleTimerReset,
                        onDurationChange: handleDashboardDurationChange
                    }}
                />;
            case Page.ToDoList:
                return <ToDoList tasks={tasks} subjects={subjects} onAddTask={handleAddTask} onUpdateTask={handleUpdateTask} onDeleteTask={handleDeleteTask} />;
            case Page.StudyPlanner:
                return <StudyPlanner subjects={subjects} />;
            case Page.SubjectNotes:
                return <SubjectNotes notes={notes} subjects={subjects} onAddNote={handleAddNote} onUpdateNote={handleUpdateNote} onDeleteNote={handleDeleteNote} />;
            case Page.ResourceHub:
                return <ResourceHub resources={resources} subjects={subjects} onAddResource={handleAddResource} onDeleteResource={handleDeleteResource} />;
            case Page.ExamTracker:
                return <ExamTracker exams={exams} subjects={subjects} onAddExam={handleAddExam} onUpdateExam={handleUpdateExam} onDeleteExam={handleDeleteExam} />;
            case Page.PranitasTimer:
                return <PomodoroTimerPage
                            timeLeft={timeLeft}
                            isRunning={isTimerRunning}
                            mode={timerMode}
                            workDuration={workDuration}
                            breakDuration={breakDuration}
                            onStartPause={handleTimerStartPause}
                            onReset={handleTimerReset}
                            onUpdateDurations={handleUpdateDurations}
                        />;
            case Page.DoubtSolver:
                return <DoubtSolver name={name} />;
            default:
                return <Dashboard
                    name={name}
                    subjects={subjects}
                    tasks={tasks}
                    exams={exams}
                    setActivePage={setActivePage}
                    onStartDailyChallenge={() => setIsDailyChallengeOpen(true)}
                    timerProps={{
                        timeLeft,
                        isRunning: isTimerRunning,
                        duration: workDuration,
                        onStartPause: handleTimerStartPause,
                        onReset: handleTimerReset,
                        onDurationChange: handleDashboardDurationChange
                    }}
                />;
        }
    };

    return (
        <div className="min-h-screen text-brand-text-primary">
            <Sidebar activePage={activePage} setActivePage={setActivePage} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
            {isSidebarOpen && <div onClick={() => setIsSidebarOpen(false)} className="fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden"></div>}
            
            <Header 
                onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
                gamificationStats={gamificationStats}
                onProfilePicChange={handleProfilePicChange}
                onNameChange={handleNameChange}
            />

            <main className={`pt-20 transition-all duration-300 ${isSidebarOpen ? 'md:pl-64' : 'md:pl-0'}`}>
                 {isApiKeyMissing && (
                    <div className="bg-red-500/80 backdrop-blur-sm text-white text-center p-2 mx-4 md:mx-8 -mt-4 mb-4 rounded-b-lg border border-red-500 shadow-lg">
                        <strong>Warning:</strong> Gemini API key is not configured. AI features will not work. Please set it in your Vercel environment variables.
                    </div>
                )}
                <div className="max-w-7xl mx-auto">
                    {renderPage()}
                </div>
            </main>

            {isDailyChallengeOpen && <DailyChallenge onClose={() => setIsDailyChallengeOpen(false)} />}
            {gamificationStats && <Chatbot name={gamificationStats.name || 'Pranita'} />}
        </div>
    );
};


const App: React.FC = () => {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  )
}

export default App;