



import React, { useState, useEffect } from 'react';
import { Subject, Task, Exam, Page } from '../types';
import { SettingsIcon, PlayIcon, PauseIcon, ResetIcon, ChallengeIcon } from './icons/Icon';
import Modal from './Modal';
import { syllabusData } from '../data/syllabusData';

interface TimerProps {
    timeLeft: number;
    isRunning: boolean;
    duration: number;
    onStartPause: () => void;
    onReset: () => void;
    onDurationChange: (newDuration: number) => void;
}
interface DashboardProps {
    name: string;
    subjects: Subject[];
    tasks: Task[];
    exams: Exam[];
    setActivePage: (page: Page) => void;
    onStartDailyChallenge: () => void;
    timerProps: TimerProps;
}

const TodaysTasks: React.FC<{ tasks: Task[], subjects: Subject[], setActivePage: (page: Page) => void }> = ({ tasks, subjects, setActivePage }) => {
    const today = new Date().toISOString().split('T')[0];
    const todaysTasks = tasks.filter(task => task.dueDate === today && !task.isCompleted).slice(0, 5); // Show max 5 tasks

    return (
        <div className="bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-xl shadow-lg h-full flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold">Today's Tasks</h3>
                <button 
                    onClick={() => setActivePage(Page.ToDoList)}
                    className="text-sm font-semibold text-brand-accent hover:underline"
                >
                    View All
                </button>
            </div>
            <div className="flex-1">
                {todaysTasks.length > 0 ? (
                    <ul className="space-y-2">
                        {todaysTasks.map(task => {
                            const subject = subjects.find(s => s.id === task.subjectId);
                            return (
                                <li 
                                    key={task.id} 
                                    onClick={() => setActivePage(Page.ToDoList)}
                                    className="flex items-center p-2 -ml-2 rounded-lg cursor-pointer hover:bg-white/5 transition-colors"
                                >
                                    <span className="w-3 h-3 rounded-full mr-3 flex-shrink-0" style={{ backgroundColor: subject?.color || '#ccc' }}></span>
                                    <span className="text-brand-text-primary truncate">{task.text}</span>
                                </li>
                            )
                        })}
                    </ul>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                        <p className="text-brand-text-secondary mb-4">No tasks for today. Good job, or add some!</p>
                        <button 
                            onClick={() => setActivePage(Page.ToDoList)}
                            className="bg-brand-accent text-black font-bold py-2 px-4 rounded-lg text-sm hover:bg-yellow-300 transition-transform transform hover:scale-105"
                        >
                            Add Task
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};


const Timer: React.FC<{ timerProps: TimerProps }> = ({ timerProps }) => {
    const { timeLeft, isRunning, duration, onStartPause, onReset, onDurationChange } = timerProps;

    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [newDurationInput, setNewDurationInput] = useState(duration);

    useEffect(() => {
        setNewDurationInput(duration);
    }, [duration]);

    const handleSettingsSave = () => {
        const newDur = Math.max(1, newDurationInput);
        onDurationChange(newDur);
        setIsSettingsOpen(false);
    };

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    return (
        <div className="bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-xl shadow-lg flex flex-col justify-between">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold">Pranita's Timer</h3>
                <button onClick={() => setIsSettingsOpen(true)} className="text-brand-text-secondary hover:text-brand-accent transition-colors">
                    <SettingsIcon className="w-6 h-6" />
                </button>
            </div>
            
            <div className="flex flex-col items-center justify-center">
                <div className="font-digital text-6xl text-brand-accent tracking-wider">
                    {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
                </div>
                <p className="text-brand-text-secondary text-sm mt-2">{isRunning ? 'In Progress' : 'Paused'}</p>
            </div>

            <div className="flex items-center justify-center gap-4 mt-6">
                <button
                    onClick={onReset}
                    className="bg-white/10 text-brand-text-primary p-4 rounded-full hover:bg-white/20 transition-all"
                    aria-label="Reset Timer"
                >
                   <ResetIcon className="w-6 h-6" />
                </button>
                <button
                    onClick={onStartPause}
                    className="bg-brand-accent text-black w-16 h-16 rounded-full hover:bg-yellow-300 transition-all flex items-center justify-center transform hover:scale-110"
                    aria-label={isRunning ? "Pause Timer" : "Start Timer"}
                >
                    {isRunning ? <PauseIcon className="w-8 h-8" /> : <PlayIcon className="w-8 h-8" />}
                </button>
            </div>

            <Modal title="Set Timer Duration" isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)}>
                 <p className="text-brand-text-secondary mb-4">Set the work session duration in minutes.</p>
                 <div className="flex gap-2 mb-4">
                    <input
                        type="number"
                        value={newDurationInput}
                        onChange={(e) => setNewDurationInput(Number(e.target.value))}
                        className="w-full bg-white/5 border border-white/10 rounded-md p-2 text-center"
                        min="1"
                    />
                    <button onClick={handleSettingsSave} className="bg-brand-accent text-black font-bold px-6 rounded-md">Set</button>
                </div>
            </Modal>
        </div>
    );
};

const InspirationalQuote: React.FC = () => {
    const quotes = [
        { text: "The future depends on what you do today.", author: "Mahatma Gandhi" },
        { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
        { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
        { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
        { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
        { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
        { text: "The will to win, the desire to succeed, the urge to reach your full potential... these are the keys that will unlock the door to personal excellence.", author: "Confucius" },
        { text: "Strive for progress, not perfection.", author: "Unknown" },
        { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
        { text: "The expert in anything was once a beginner.", author: "Helen Hayes" },
        { text: "You are never too old to set another goal or to dream a new dream.", author: "C.S. Lewis" },
        { text: "Our greatest weakness lies in giving up. The most certain way to succeed is always to try just one more time.", author: "Thomas A. Edison" },
        { text: "The journey of a thousand miles begins with a single step.", author: "Lao Tzu" },
        { text: "Start where you are. Use what you have. Do what you can.", author: "Arthur Ashe" },
        { text: "Either you run the day or the day runs you.", author: "Jim Rohn" },
        { text: "The harder you work for something, the greater you'll feel when you achieve it.", author: "Unknown" },
        { text: "Dream bigger. Do bigger.", author: "Unknown" },
        { text: "I find that the harder I work, the more luck I seem to have.", author: "Thomas Jefferson" },
        { text: "Success is the sum of small efforts, repeated day in and day out.", author: "Robert Collier" },
        { text: "The best way to predict the future is to create it.", author: "Abraham Lincoln" },
        { text: "Push yourself, because no one else is going to do it for you.", author: "Unknown" },
        { text: "Your limitation—it's only your imagination.", author: "Unknown" },
        { text: "Sometimes later becomes never. Do it now.", author: "Unknown" },
        { text: "Great things never come from comfort zones.", author: "Unknown" },
        { text: "Dream it. Wish it. Do it.", author: "Unknown" },
        { text: "Success doesn’t just find you. You have to go out and get it.", author: "Unknown" },
        { text: "The key to success is to focus on goals, not obstacles.", author: "Unknown" },
        { text: "The beautiful thing about learning is that no one can take it away from you.", author: "B.B. King" },
        { text: "Education is the most powerful weapon which you can use to change the world.", author: "Nelson Mandela" },
        { text: "An investment in knowledge pays the best interest.", author: "Benjamin Franklin" },
        { text: "The cure for boredom is curiosity. There is no cure for curiosity.", author: "Dorothy Parker" },
        { text: "He who has a why to live can bear almost any how.", author: "Friedrich Nietzsche" },
        { text: "The man who moves a mountain begins by carrying away small stones.", author: "Confucius" },
        { text: "What you get by achieving your goals is not as important as what you become by achieving your goals.", author: "Zig Ziglar" },
        { text: "By failing to prepare, you are preparing to fail.", author: "Benjamin Franklin" },
        { text: "A river cuts through rock, not because of its power, but because of its persistence.", author: "Jim Watkins" },
        { text: "Well done is better than well said.", author: "Benjamin Franklin" },
        { text: "I am not a product of my circumstances. I am a product of my decisions.", author: "Stephen Covey" },
        { text: "There is no substitute for hard work.", author: "Thomas Edison" },
        { text: "Perseverance is not a long race; it is many short races one after the other.", author: "Walter Elliot" },
        { text: "The difference between ordinary and extraordinary is that little extra.", author: "Jimmy Johnson" },
        { text: "You don’t have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
        { text: "It's not whether you get knocked down, it's whether you get up.", author: "Vince Lombardi" },
        { text: "Doubt kills more dreams than failure ever will.", author: "Suzy Kassem" },
        { text: "You've got to get up every morning with determination if you're going to go to bed with satisfaction.", author: "George Lorimer" },
        { text: "A little progress each day adds up to big results.", author: "Unknown" },
        { text: "The secret to your success is found in your daily routine.", author: "John C. Maxwell" },
        { text: "You can't have a better tomorrow if you're still thinking about yesterday.", author: "Charles F. Kettering" },
        { text: "If you get tired, learn to rest, not to quit.", author: "Banksy" },
        { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
        { text: "I didn’t fail the test. I just found 100 ways to do it wrong.", author: "Benjamin Franklin" },
        { text: "It is never too late to be what you might have been.", author: "George Eliot" },
        { text: "To be the best, you must be able to handle the worst.", author: "Wilson Kanadi" },
        { text: "If you are not willing to risk the usual, you will have to settle for the ordinary.", author: "Jim Rohn" },
        { text: "All our dreams can come true if we have the courage to pursue them.", author: "Walt Disney" },
        { text: "If you can dream it, you can do it.", author: "Walt Disney" },
        { text: "Good, better, best. Never let it rest. 'Til your good is better and your better is best.", author: "St. Jerome" },
        { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
        { text: "Quality is not an act, it is a habit.", author: "Aristotle" },
        { text: "Genius is one percent inspiration, ninety-nine percent perspiration.", author: "Thomas Edison" },
        { text: "The way to get started is to quit talking and begin doing.", author: "Walt Disney" },
        { text: "The foundation of every state is the education of its youth.", author: "Diogenes" },
        { text: "A person who never made a mistake never tried anything new.", author: "Albert Einstein" },
        { text: "Learning is not attained by chance, it must be sought for with ardor and attended to with diligence.", author: "Abigail Adams" },
        { text: "The roots of education are bitter, but the fruit is sweet.", author: "Aristotle" },
        { text: "Procrastination makes easy things hard, hard things harder.", author: "Mason Cooley" },
        { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
        { text: "Never give up on a dream just because of the time it will take to accomplish it. The time will pass anyway.", author: "Earl Nightingale" },
        { text: "Be stronger than your strongest excuse.", author: "Unknown" },
        { text: "The pain you feel today will be the strength you feel tomorrow.", author: "Unknown" },
        { text: "Opportunities don't happen, you create them.", author: "Chris Grosser" },
        { text: "Success is where preparation and opportunity meet.", author: "Bobby Unser" },
        { text: "The successful warrior is the average man, with laser-like focus.", author: "Bruce Lee" },
        { text: "There are no shortcuts to any place worth going.", author: "Beverly Sills" },
        { text: "Failure is the opportunity to begin again more intelligently.", author: "Henry Ford" },
        { text: "You are the only one who can limit your greatness.", author: "Unknown" },
        { text: "Believe in yourself and all that you are. Know that there is something inside you that is greater than any obstacle.", author: "Christian D. Larson" },
        { text: "Your time is limited, so don't waste it living someone else's life.", author: "Steve Jobs" },
        { text: "The mind is not a vessel to be filled, but a fire to be kindled.", author: "Plutarch" },
        { text: "Live as if you were to die tomorrow. Learn as if you were to live forever.", author: "Mahatma Gandhi" },
        { text: "The only thing that stands between you and your dream is the will to try and the belief that it is actually possible.", author: "Joel Brown" },
        { text: "Don't be pushed around by the fears in your mind. Be led by the dreams in your heart.", author: "Roy T. Bennett" },
        { text: "The best time to plant a tree was 20 years ago. The second best time is now.", author: "Chinese Proverb" },
        { text: "Do something today that your future self will thank you for.", author: "Sean Patrick Flanery" },
        { text: "Wake up with determination. Go to bed with satisfaction.", author: "Unknown" },
        { text: "It's going to be hard, but hard does not mean impossible.", author: "Unknown" },
        { text: "Learning is a treasure that will follow its owner everywhere.", author: "Chinese Proverb" },
        { text: "Don't let what you cannot do interfere with what you can do.", author: "John Wooden" },
        { text: "Nothing is impossible. The word itself says 'I'm possible!'", author: "Audrey Hepburn" },
        { text: "The secret of success is to do the common thing uncommonly well.", author: "John D. Rockefeller Jr." },
        { text: "You don't find will power, you create it.", author: "Unknown" },
        { text: "Success is walking from failure to failure with no loss of enthusiasm.", author: "Winston Churchill" },
        { text: "Winners are not people who never fail, but people who never quit.", author: "Edwin Louis Cole" },
        { text: "Motivation is what gets you started. Habit is what keeps you going.", author: "Jim Ryun" },
        { text: "The purpose of our lives is to be happy.", author: "Dalai Lama" },
        { text: "You miss 100% of the shots you don't take.", author: "Wayne Gretzky" },
        { text: "I have not failed. I've just found 10,000 ways that won't work.", author: "Thomas A. Edison" },
        { text: "Challenges are what make life interesting and overcoming them is what makes life meaningful.", author: "Joshua J. Marine" },
        { text: "If you want to lift yourself up, lift up someone else.", author: "Booker T. Washington" },
        { text: "To accomplish great things, we must not only act, but also dream, not only plan, but also believe.", author: "Anatole France" },
        { text: "I can't change the direction of the wind, but I can adjust my sails to always reach my destination.", author: "Jimmy Dean" },
    ];
    // Get a quote based on the day of the year to ensure it changes every day
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = (now.getTime() - start.getTime()) + ((start.getTimezoneOffset() - now.getTimezoneOffset()) * 60 * 1000);
    const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
    const quote = quotes[dayOfYear % quotes.length];

    return (
        <div className="bg-white/5 backdrop-blur-md border border-white/10 p-8 rounded-xl shadow-lg text-center">
             <span className="text-5xl text-brand-accent font-serif leading-none">&rdquo;</span>
            <p className="text-xl md:text-2xl italic text-brand-text-primary -mt-4">{quote.text}</p>
            <p className="text-brand-text-secondary mt-4">&ndash; {quote.author}</p>
        </div>
    );
}

const BookIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
    </svg>
);


const SyllabusCard: React.FC<{ onOpen: () => void }> = ({ onOpen }) => (
    <div onClick={onOpen} className="bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-xl shadow-lg h-full flex flex-col items-center justify-center text-center cursor-pointer hover:bg-white/10 transition-colors group">
        <BookIcon className="w-12 h-12 text-brand-accent mb-4 group-hover:scale-110 transition-transform" />
        <h3 className="text-xl font-bold">BAMS Syllabus</h3>
        <p className="text-brand-text-secondary mt-1">View the 1st Prof syllabus.</p>
    </div>
);

const SyllabusViewerModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const [activeSubjectIndex, setActiveSubjectIndex] = useState<number | null>(0);

    const toggleSubject = (index: number) => {
        setActiveSubjectIndex(activeSubjectIndex === index ? null : index);
    };

    return (
        <Modal isOpen={true} onClose={onClose} title="BAMS 1st Professional Syllabus" size="4xl">
            <div className="max-h-[75vh] overflow-y-auto pr-2">
                <p className="text-brand-text-secondary mb-6 text-center">Central Council of Indian Medicine, New Delhi</p>
                <div className="space-y-4">
                    {syllabusData.map((subject, index) => (
                        <div key={index} className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
                            <button
                                onClick={() => toggleSubject(index)}
                                className="w-full text-left p-5 flex justify-between items-center"
                            >
                                <h2 className="text-lg font-semibold text-brand-text-primary">{subject.title}</h2>
                                <svg
                                    className={`w-6 h-6 text-brand-text-secondary transform transition-transform ${activeSubjectIndex === index ? 'rotate-180' : ''}`}
                                    fill="none" viewBox="0 0 24 24" stroke="currentColor"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>
                            {activeSubjectIndex === index && (
                                <div
                                    className="p-6 border-t border-white/10 animate-modal-in"
                                    dangerouslySetInnerHTML={{ __html: subject.content }}
                                >
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </Modal>
    );
};


const Dashboard: React.FC<DashboardProps> = ({ name, subjects, tasks, onStartDailyChallenge, timerProps, setActivePage }) => {
    
    const [isSyllabusOpen, setIsSyllabusOpen] = useState(false);
    const today = new Date();
    const dateString = today.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
    
    React.useEffect(() => {
        if ('Notification' in window && Notification.permission !== 'granted') {
            Notification.requestPermission();
        }
    }, []);

    return (
        <div className="p-4 md:p-8 space-y-8">
            {/* Welcome Header */}
            <div>
                <h1 className="text-3xl md:text-4xl font-bold text-brand-text-primary">Welcome back, {name}!</h1>
                <p className="text-brand-text-secondary">{dateString}</p>
                <p className="text-lg mt-2">Study Smart. Stay Focused. <span className="font-bold text-brand-accent">You Got This.</span></p>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1"><TodaysTasks tasks={tasks} subjects={subjects} setActivePage={setActivePage} /></div>
                <div className="lg:col-span-1"><Timer timerProps={timerProps} /></div>
                <div className="lg:col-span-1"><SyllabusCard onOpen={() => setIsSyllabusOpen(true)} /></div>
            </div>

            {/* Daily Challenge Banner */}
            <div className="bg-white/5 backdrop-blur-md border border-white/10 p-8 rounded-xl shadow-lg text-center flex flex-col items-center relative overflow-hidden">
                <div className="absolute -top-1/2 -left-1/2 w-[200%] h-[200%] bg-[radial-gradient(circle_at_center,_rgba(202,138,4,0.1)_0%,_rgba(202,138,4,0)_50%)]"></div>
                <div className="relative z-10 flex flex-col items-center">
                    <div className="p-3 rounded-full mb-4 bg-yellow-400/10 border border-yellow-400/20">
                        <ChallengeIcon className="w-8 h-8 text-brand-accent" />
                    </div>
                    <h3 className="text-2xl font-bold mb-2 text-brand-text-primary">Daily Ayurveda Challenge</h3>
                    <p className="max-w-md mb-6 text-brand-text-secondary">Test your knowledge with 5 unique questions generated by AI every day.</p>
                    <button onClick={onStartDailyChallenge} className="bg-brand-accent text-black font-bold py-3 px-8 rounded-lg hover:bg-yellow-300 transition-transform transform hover:scale-105">
                        Start Today's Challenge
                    </button>
                </div>
            </div>


            {/* Inspirational Quote */}
            <InspirationalQuote />

            {isSyllabusOpen && <SyllabusViewerModal onClose={() => setIsSyllabusOpen(false)} />}
        </div>
    );
};

export default Dashboard;