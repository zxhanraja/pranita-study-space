import React, { useState, useEffect } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import { DailyChallengeQuestion } from '../types';
import { useToast } from '../contexts/ToastContext';
import { CloseIcon } from './icons/Icon';
import useLocalStorage from '../hooks/useLocalStorage';
import { syllabusData } from '../data/syllabusData';

interface DailyChallengeProps {
    onClose: () => void;
}

const challengeSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            question: { type: Type.STRING },
            options: {
                type: Type.OBJECT,
                properties: {
                    a: { type: Type.STRING },
                    b: { type: Type.STRING },
                    c: { type: Type.STRING },
                    d: { type: Type.STRING },
                },
                required: ["a", "b", "c", "d"]
            },
            correct_option: { type: Type.STRING, enum: ["a", "b", "c", "d"] },
            explanation: { type: Type.STRING }
        },
        required: ["question", "options", "correct_option", "explanation"]
    }
};

const formatSyllabusForPrompt = (data: typeof syllabusData): string => {
    return data.map(subject => `
        SUBJECT: ${subject.title}
        CONTENT: ${subject.content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()}
    `).join('\n\n');
};

const DailyChallenge: React.FC<DailyChallengeProps> = ({ onClose }) => {
    const [questions, setQuestions] = useState<DailyChallengeQuestion[] | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [currentQ, setCurrentQ] = useState(0);
    const [answers, setAnswers] = useState<(string | null)[]>([]);
    const [showSolution, setShowSolution] = useState<boolean[]>([]);
    const [questionHistory, setQuestionHistory] = useLocalStorage<string[]>('dailyChallengeHistory', []);
    const { addToast } = useToast();

    useEffect(() => {
        const fetchChallenge = async () => {
            try {
                if (!process.env.API_KEY) throw new Error("API key is missing.");
                const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
                
                const syllabusText = formatSyllabusForPrompt(syllabusData);
                const historyPrompt = questionHistory.length > 0 ? `
                    Here are the questions that have been asked recently. DO NOT repeat these exact questions or very similar variations of them:
                    ${questionHistory.map(q => `- ${q}`).join('\n')}
                ` : '';

                const prompt = `
                    You are an expert examiner for BAMS (Ayurveda) students.
                    Based on the provided CCIM syllabus for the first year, generate 5 unique, medium-difficulty multiple-choice questions.
                    The questions should cover a mix of subjects from the syllabus like Padartha Vigyan, Kriya Sharir, Rachana Sharir, Sanskrit, and Ashtang Hridaya.
                    ${historyPrompt}

                    SYLLABUS CONTEXT:
                    ---
                    ${syllabusText}
                    ---
                `;

                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash',
                    contents: prompt,
                    config: {
                        responseMimeType: "application/json",
                        responseSchema: challengeSchema,
                    }
                });

                const parsedQuestions = JSON.parse(response.text);
                setQuestions(parsedQuestions);
                setAnswers(new Array(parsedQuestions.length).fill(null));
                setShowSolution(new Array(parsedQuestions.length).fill(false));

                const newQuestionsText = parsedQuestions.map((q: DailyChallengeQuestion) => q.question);
                const updatedHistory = [...questionHistory, ...newQuestionsText];
                // Keep only the last 50 questions to prevent the prompt from getting too large
                if (updatedHistory.length > 50) {
                    updatedHistory.splice(0, updatedHistory.length - 50);
                }
                setQuestionHistory(updatedHistory);

            } catch (err) {
                console.error("Failed to fetch daily challenge:", err);
                let userFriendlyError = 'Could not generate daily challenge. Please try again later.';
                const errorMessage = err instanceof Error ? err.message : JSON.stringify(err);

                if (errorMessage.includes('403') && (errorMessage.includes('leaked') || errorMessage.includes('PERMISSION_DENIED'))) {
                    userFriendlyError = 'Your API Key was blocked for security reasons. Please generate a new key from Google AI Studio and update your app settings.';
                } else if (errorMessage.includes('API key not valid')) {
                    userFriendlyError = 'Your API Key is not valid. Please check it and try again.';
                }
                
                addToast(userFriendlyError, 'error');
                onClose();
            } finally {
                setIsLoading(false);
            }
        };

        fetchChallenge();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleAnswer = (option: string) => {
        const newAnswers = [...answers];
        newAnswers[currentQ] = option;
        setAnswers(newAnswers);

        const newShowSolution = [...showSolution];
        newShowSolution[currentQ] = true;
        setShowSolution(newShowSolution);
    };

    const question = questions?.[currentQ];

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 z-40 flex justify-center items-center p-4">
            <div className="bg-zinc-900 rounded-xl shadow-2xl w-full max-w-2xl p-6 relative animate-modal-in flex flex-col max-h-[90vh]">
                <div className="flex justify-between items-center mb-4 flex-shrink-0">
                    <h2 className="text-2xl font-bold text-brand-text-primary">Daily Ayurveda Challenge</h2>
                    <button onClick={onClose} className="text-brand-text-secondary hover:text-brand-text-primary transition-colors"><CloseIcon className="w-6 h-6" /></button>
                </div>
                
                {isLoading ? (
                    <div className="flex-1 flex justify-center items-center">
                        <div className="w-12 h-12 border-4 border-brand-accent border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : (
                    <>
                        <div className="flex-1 overflow-y-auto pr-2">
                            {question && (
                                <div>
                                    <p className="mb-2 text-brand-text-secondary">Question {currentQ + 1} of {questions!.length}</p>
                                    <p className="text-lg font-semibold mb-4">{question.question}</p>
                                    <div className="space-y-3">
                                        {Object.entries(question.options).map(([key, text]) => {
                                            const isSelected = answers[currentQ] === key;
                                            const isCorrect = question.correct_option === key;
                                            let buttonClass = 'bg-zinc-800 hover:border-brand-accent';
                                            if (showSolution[currentQ]) {
                                                if (isCorrect) {
                                                    buttonClass = 'bg-green-500 border-green-500 text-white';
                                                } else if (isSelected && !isCorrect) {
                                                    buttonClass = 'bg-red-500 border-red-500 text-white';
                                                }
                                            } else if (isSelected) {
                                                buttonClass = 'bg-brand-accent border-brand-accent text-white';
                                            }

                                            return (
                                                <button
                                                    key={key}
                                                    onClick={() => handleAnswer(key)}
                                                    disabled={showSolution[currentQ]}
                                                    className={`w-full text-left p-3 rounded-lg transition-colors border-2 border-transparent disabled:cursor-not-allowed ${buttonClass}`}
                                                >
                                                    <span className="font-bold mr-2">{key.toUpperCase()}.</span>{text}
                                                </button>
                                            );
                                        })}
                                    </div>
                                    {showSolution[currentQ] && (
                                        <div className="mt-4 p-4 bg-zinc-800 rounded-lg animate-modal-in">
                                            <h4 className="font-bold text-brand-accent mb-2">Explanation</h4>
                                            <p className="text-brand-text-secondary">{question.explanation}</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                        <div className="flex justify-between mt-6 flex-shrink-0">
                                <button onClick={() => setCurrentQ(q => Math.max(0, q-1))} disabled={currentQ === 0} className="bg-zinc-800 hover:bg-zinc-700 transition-colors py-2 px-6 rounded-lg disabled:opacity-50">Previous</button>
                                {currentQ < (questions?.length || 0) - 1 ? (
                                    <button onClick={() => setCurrentQ(q => q+1)} className="bg-brand-accent text-black font-bold py-2 px-6 rounded-lg">Next</button>
                                ) : (
                                    <button onClick={onClose} className="bg-green-500 text-white py-2 px-6 rounded-lg">Finish</button>
                                )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default DailyChallenge;