import React, { useState, useMemo } from 'react';
import { StoredTestResult } from '../types';
import { GoogleGenAI } from '@google/genai';
import { useToast } from '../contexts/ToastContext';

interface PerformanceAnalysisProps {
    testHistory: StoredTestResult[];
}

const StatCard: React.FC<{ title: string; value: string | number; }> = ({ title, value }) => (
    <div className="bg-brand-surface p-6 rounded-xl shadow-lg text-center">
        <p className="text-3xl font-bold text-brand-accent">{value}</p>
        <p className="text-brand-text-secondary text-sm font-medium">{title}</p>
    </div>
);

const PerformanceAnalysis: React.FC<PerformanceAnalysisProps> = ({ testHistory }) => {
    const [analysis, setAnalysis] = useState('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const { addToast } = useToast();

    const overallStats = useMemo(() => {
        if (testHistory.length === 0) {
            return {
                totalTests: 0,
                totalQuestions: 0,
                correct: 0,
                incorrect: 0,
                accuracy: 0,
                avgTime: 0
            };
        }
        const totalTests = testHistory.length;
        const totalQuestions = testHistory.reduce((sum, t) => sum + t.result.totalQuestions, 0);
        const correct = testHistory.reduce((sum, t) => sum + t.result.correctAnswers, 0);
        const totalTime = testHistory.reduce((sum, t) => sum + t.result.timeTakenSeconds, 0);

        return {
            totalTests,
            totalQuestions,
            correct,
            incorrect: totalQuestions - correct,
            accuracy: totalQuestions > 0 ? (correct / totalQuestions) * 100 : 0,
            avgTime: totalQuestions > 0 ? totalTime / totalQuestions : 0,
        };
    }, [testHistory]);

    const subjectStats = useMemo(() => {
        const stats: { [key: string]: { correct: number, total: number } } = {
            Physics: { correct: 0, total: 0 },
            Chemistry: { correct: 0, total: 0 },
            Mathematics: { correct: 0, total: 0 },
        };

        testHistory.forEach(test => {
            if (test.testSubject !== 'Full Syllabus') {
                const subject = test.testSubject;
                stats[subject].total += test.result.totalQuestions;
                stats[subject].correct += test.result.correctAnswers;
            }
        });
        
        return Object.entries(stats).map(([subject, data]) => ({
            subject,
            accuracy: data.total > 0 ? (data.correct / data.total) * 100 : 0,
        }));

    }, [testHistory]);

    const handleAnalyzePerformance = async () => {
        setIsAnalyzing(true);
        setAnalysis('');
        try {
            if (!process.env.API_KEY) throw new Error("API key is missing.");
            
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            
            // Create a concise summary of performance for the prompt
            const performanceSummary = `
                A JEE aspirant has taken ${overallStats.totalTests} mock tests.
                Overall accuracy is ${overallStats.accuracy.toFixed(2)}%.
                Subject-wise accuracy:
                - Physics: ${subjectStats.find(s => s.subject === 'Physics')?.accuracy.toFixed(2)}%
                - Chemistry: ${subjectStats.find(s => s.subject === 'Chemistry')?.accuracy.toFixed(2)}%
                - Mathematics: ${subjectStats.find(s => s.subject === 'Mathematics')?.accuracy.toFixed(2)}%
            `;

            const prompt = `
                Based on this performance summary, identify the top 3 weakest topics for this student. For each topic, provide one specific, actionable piece of advice for improvement. Format the output clearly using markdown.
                
                Performance Summary:
                ${performanceSummary}
            `;

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
                config: {
                    systemInstruction: "You are an expert JEE academic coach. Analyze student performance data and provide clear, concise, and actionable advice to help them improve. Focus on identifying specific weak areas and suggesting targeted study strategies."
                }
            });

            setAnalysis(response.text);
            addToast('Analysis complete!', 'success');

        } catch (err) {
            console.error(err);
            let userFriendlyError = 'Failed to analyze performance. Please try again.';
            const errorMessage = err instanceof Error ? err.message : JSON.stringify(err);

            if (errorMessage.includes('403') && (errorMessage.includes('leaked') || errorMessage.includes('PERMISSION_DENIED'))) {
                userFriendlyError = 'Your API Key was blocked for security reasons. Please generate a new key from Google AI Studio and update your app settings.';
            } else if (errorMessage.includes('API key not valid')) {
                userFriendlyError = 'Your API Key is not valid. Please check it and try again.';
            }
            addToast(userFriendlyError, 'error');
        } finally {
            setIsAnalyzing(false);
        }
    };

    if (testHistory.length === 0) {
        return (
            <div className="p-8 text-center">
                <div className="bg-brand-surface p-12 rounded-xl">
                    <h2 className="text-2xl font-bold mb-2">No Data to Analyze</h2>
                    <p className="text-brand-text-secondary">Complete a mock test from the 'Mock Tests' section to see your performance analysis.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-8 space-y-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <StatCard title="Total Tests Taken" value={overallStats.totalTests} />
                <StatCard title="Overall Accuracy" value={`${overallStats.accuracy.toFixed(2)}%`} />
                <StatCard title="Correct Answers" value={overallStats.correct} />
                <StatCard title="Avg. Time / Q" value={`${overallStats.avgTime.toFixed(1)}s`} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-brand-surface p-6 rounded-xl shadow-lg">
                    <h3 className="text-xl font-bold mb-4">Subject-wise Accuracy</h3>
                    <div className="space-y-4">
                        {subjectStats.map(stat => (
                            <div key={stat.subject}>
                                <div className="flex justify-between items-center mb-1">
                                    <span className="font-semibold">{stat.subject}</span>
                                    <span className="text-brand-accent font-bold">{stat.accuracy.toFixed(1)}%</span>
                                </div>
                                <div className="w-full bg-brand-primary rounded-full h-4">
                                    <div className="bg-brand-accent h-4 rounded-full" style={{ width: `${stat.accuracy}%`, transition: 'width 0.5s' }}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="bg-brand-surface p-6 rounded-xl shadow-lg">
                    <h3 className="text-xl font-bold mb-4">AI-Powered Insights</h3>
                    <p className="text-brand-text-secondary mb-4">Get personalized advice based on your performance to identify and improve your weak areas.</p>
                    <button 
                        onClick={handleAnalyzePerformance}
                        disabled={isAnalyzing}
                        className="w-full bg-brand-accent text-white font-bold py-3 rounded-lg hover:bg-opacity-80 disabled:bg-brand-primary flex items-center justify-center"
                    >
                         {isAnalyzing ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg>
                                Analyzing...
                            </>
                        ) : "Analyze My Performance"}
                    </button>
                    {analysis && (
                        <div className="mt-4 bg-brand-bg p-4 rounded-md animate-modal-in">
                             <pre className="text-brand-text-primary whitespace-pre-wrap font-sans">{analysis}</pre>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PerformanceAnalysis;