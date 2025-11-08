import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { MockTest, TestResult, MockQuestion } from '../types';

interface MockTestsProps {
    tests: MockTest[];
    onMockTestCompleted: (test: MockTest, result: TestResult) => void;
}

const difficultyColors: { [key: string]: string } = {
    Easy: 'bg-green-500 text-white',
    Medium: 'bg-yellow-400 text-brand-bg',
    Hard: 'bg-red-500 text-white',
};

const TestSelection: React.FC<{ tests: MockTest[], onStart: (test: MockTest) => void }> = ({ tests, onStart }) => {
    const [difficultyFilter, setDifficultyFilter] = useState<'All' | 'Easy' | 'Medium' | 'Hard'>('All');

    const filteredTests = useMemo(() => {
        if (difficultyFilter === 'All') {
            return tests;
        }
        return tests.filter(test => test.difficulty === difficultyFilter);
    }, [tests, difficultyFilter]);

    return (
        <div className="p-8">
            <h2 className="text-3xl font-bold mb-6">Available Mock Tests</h2>
            
            <div className="flex justify-center mb-8">
                <div className="flex space-x-1 bg-brand-surface p-1.5 rounded-xl">
                    {(['All', 'Easy', 'Medium', 'Hard'] as const).map(level => (
                        <button
                            key={level}
                            onClick={() => setDifficultyFilter(level)}
                            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${difficultyFilter === level ? 'bg-brand-accent text-brand-bg' : 'text-brand-text-secondary hover:bg-brand-primary'}`}
                        >
                            {level}
                        </button>
                    ))}
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTests.map(test => (
                    <div key={test.id} className="bg-brand-surface p-6 rounded-xl shadow-lg flex flex-col justify-between">
                        <div>
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="text-xl font-bold text-brand-accent pr-2">{test.title}</h3>
                                <span className={`px-2 py-1 text-xs font-bold rounded-full flex-shrink-0 ${difficultyColors[test.difficulty]}`}>
                                    {test.difficulty}
                                </span>
                            </div>
                            <p className="text-brand-text-secondary mt-2">{test.questions.length} Questions</p>
                            <p className="text-brand-text-secondary">{test.durationMinutes} Minutes</p>
                        </div>
                        <button onClick={() => onStart(test)} className="mt-6 bg-brand-accent text-white font-bold py-2 px-4 rounded-lg hover:bg-opacity-80 transition-colors">
                            Start Test
                        </button>
                    </div>
                ))}
                {filteredTests.length === 0 && (
                    <div className="col-span-full text-center py-16 bg-brand-surface rounded-lg">
                        <p className="text-brand-text-secondary">No mock tests found for the selected difficulty.</p>
                    </div>
                )}
            </div>
        </div>
    );
};


const ActiveTest: React.FC<{ test: MockTest, onFinish: (result: TestResult) => void }> = ({ test, onFinish }) => {
    const [currentQ, setCurrentQ] = useState(0);
    const [answers, setAnswers] = useState<{ [key: string]: string }>({});
    const [markedForReview, setMarkedForReview] = useState<string[]>([]);
    const [timeLeft, setTimeLeft] = useState(test.durationMinutes * 60);
    const startTime = useRef(Date.now());

    const handleSubmit = useCallback(() => {
        const timeTakenSeconds = Math.floor((Date.now() - startTime.current) / 1000);
        let correctAnswers = 0;
        test.questions.forEach(q => {
            if (answers[q.id] === q.correctOption) {
                correctAnswers++;
            }
        });
        const result: TestResult = {
            score: (correctAnswers / test.questions.length) * 100,
            totalQuestions: test.questions.length,
            correctAnswers,
            incorrectAnswers: test.questions.length - Object.keys(answers).length + (Object.keys(answers).length - correctAnswers),
            timeTakenSeconds,
            answers
        };
        onFinish(result);
    }, [answers, onFinish, test]);

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    handleSubmit();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [handleSubmit]);

    const handleSelectOption = (qId: string, optionKey: string) => {
        setAnswers(prev => ({ ...prev, [qId]: optionKey }));
    };
    
    const handleMarkForReview = (qId: string) => {
        setMarkedForReview(prev => prev.includes(qId) ? prev.filter(id => id !== qId) : [...prev, qId]);
    }

    const question = test.questions[currentQ];
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    return (
        <div className="flex h-full">
            <div className="flex-1 p-8 overflow-y-auto">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold">{test.title}</h2>
                    <div className="text-2xl font-bold bg-brand-surface px-4 py-2 rounded-lg tabular-nums">
                        {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
                    </div>
                </div>
                <div className="bg-brand-surface p-6 rounded-xl">
                    <p className="mb-4">Question {currentQ + 1} of {test.questions.length}</p>
                    <p className="text-lg mb-6">{question.questionText}</p>
                    <div className="space-y-3">
                        {question.options.map(opt => (
                            <button
                                key={opt.key}
                                onClick={() => handleSelectOption(question.id, opt.key)}
                                className={`w-full text-left p-4 rounded-lg transition-colors border-2 ${answers[question.id] === opt.key ? 'bg-brand-accent border-brand-accent text-white' : 'bg-brand-primary border-transparent hover:border-brand-accent'}`}
                            >
                                <span className="font-bold mr-3">{opt.key.toUpperCase()}.</span>{opt.text}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="flex justify-between mt-6">
                    <button onClick={() => setCurrentQ(q => Math.max(0, q - 1))} disabled={currentQ === 0} className="bg-brand-primary py-2 px-6 rounded-lg disabled:opacity-50">Previous</button>
                    <button onClick={() => handleMarkForReview(question.id)} className={`py-2 px-6 rounded-lg ${markedForReview.includes(question.id) ? 'bg-purple-500 text-white' : 'bg-brand-primary'}`}>
                        {markedForReview.includes(question.id) ? 'Unmark' : 'Mark for Review'}
                    </button>
                    {currentQ === test.questions.length - 1 ? (
                        <button onClick={handleSubmit} className="bg-green-500 text-white py-2 px-6 rounded-lg">Submit Test</button>
                    ) : (
                        <button onClick={() => setCurrentQ(q => Math.min(test.questions.length - 1, q + 1))} className="bg-brand-accent text-white py-2 px-6 rounded-lg">Next</button>
                    )}
                </div>
            </div>
            <div className="w-64 bg-brand-surface p-4 overflow-y-auto">
                <h3 className="font-bold mb-4">Question Palette</h3>
                <div className="grid grid-cols-5 gap-2">
                    {test.questions.map((q, index) => {
                        const isAnswered = q.id in answers;
                        const isMarked = markedForReview.includes(q.id);
                        let color = 'bg-brand-primary';
                        if(isAnswered) color = 'bg-green-500';
                        if(isMarked) color = 'bg-purple-500';
                        if(currentQ === index) color += ' ring-2 ring-brand-accent';

                        return (
                            <button key={q.id} onClick={() => setCurrentQ(index)} className={`w-10 h-10 rounded-md flex items-center justify-center font-bold ${color}`}>
                                {index + 1}
                            </button>
                        )
                    })}
                </div>
                 <button onClick={handleSubmit} className="mt-8 w-full bg-green-500 text-white py-3 rounded-lg font-bold">Submit</button>
            </div>
        </div>
    );
};

const TestResultDisplay: React.FC<{ test: MockTest, result: TestResult, onRestart: () => void }> = ({ test, result, onRestart }) => {
    const [review, setReview] = useState(false);
    
    if (review) {
        return (
            <div className="p-8">
                 <button onClick={() => setReview(false)} className="bg-brand-accent text-white py-2 px-4 rounded-lg mb-6">&larr; Back to Results</button>
                 <div className="space-y-6">
                    {test.questions.map((q, index) => {
                        const userAnswer = result.answers[q.id];
                        const isCorrect = userAnswer === q.correctOption;
                        return (
                             <div key={q.id} className="bg-brand-surface p-6 rounded-xl">
                                <p className="font-bold mb-2">Q{index+1}: {q.questionText}</p>
                                {q.options.map(opt => {
                                    let borderColor = 'border-transparent';
                                    if(opt.key === q.correctOption) borderColor = 'border-green-500';
                                    else if (opt.key === userAnswer) borderColor = 'border-red-500';
                                    
                                    return <p key={opt.key} className={`p-2 my-1 rounded-md border-2 ${borderColor}`}>
                                        {opt.key.toUpperCase()}. {opt.text}
                                    </p>
                                })}
                                <p className="mt-2 text-sm text-brand-text-secondary">Your Answer: {userAnswer || 'Not Answered'}. Correct: {q.correctOption.toUpperCase()}</p>
                            </div>
                        )
                    })}
                 </div>
            </div>
        )
    }
    
    return (
        <div className="p-8 flex flex-col items-center justify-center text-center">
            <div className="bg-brand-surface p-8 rounded-2xl shadow-lg max-w-2xl">
                <h2 className="text-4xl font-bold mb-2">Test Completed!</h2>
                <h3 className="text-xl text-brand-text-secondary mb-6">{test.title}</h3>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 my-8">
                    <div><p className="text-3xl font-bold text-green-400">{result.correctAnswers}</p><p>Correct</p></div>
                    <div><p className="text-3xl font-bold text-red-400">{result.incorrectAnswers}</p><p>Incorrect</p></div>
                    <div><p className="text-3xl font-bold text-brand-accent">{result.score.toFixed(2)}%</p><p>Accuracy</p></div>
                    <div><p className="text-3xl font-bold">{Math.floor(result.timeTakenSeconds / 60)}m {result.timeTakenSeconds % 60}s</p><p>Time Taken</p></div>
                </div>

                <div className="flex gap-4 justify-center">
                    <button onClick={onRestart} className="bg-brand-primary py-3 px-6 rounded-lg font-semibold">Take Another Test</button>
                    <button onClick={() => setReview(true)} className="bg-brand-accent text-white py-3 px-6 rounded-lg font-semibold">Review Answers</button>
                </div>
            </div>
        </div>
    );
};

const MockTests: React.FC<MockTestsProps> = ({ tests, onMockTestCompleted }) => {
    const [view, setView] = useState<'selection' | 'active' | 'result'>('selection');
    const [activeTest, setActiveTest] = useState<MockTest | null>(null);
    const [result, setResult] = useState<TestResult | null>(null);

    const handleStartTest = (test: MockTest) => {
        setActiveTest(test);
        setView('active');
    };

    const handleFinishTest = (res: TestResult) => {
        if (activeTest) {
            setResult(res);
            setView('result');
            onMockTestCompleted(activeTest, res);
        }
    };

    const handleRestart = () => {
        setActiveTest(null);
        setResult(null);
        setView('selection');
    };

    if (view === 'active' && activeTest) {
        return <ActiveTest test={activeTest} onFinish={handleFinishTest} />;
    }
    if (view === 'result' && activeTest && result) {
        return <TestResultDisplay test={activeTest} result={result} onRestart={handleRestart} />;
    }
    return <TestSelection tests={tests} onStart={handleStartTest} />;
};

export default MockTests;