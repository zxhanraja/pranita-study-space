
import React, { useState, useMemo } from 'react';
import { PYQ } from '../types';

interface PYQBankProps {
    pyqs: PYQ[];
}

const QuestionCard: React.FC<{ question: PYQ }> = ({ question }) => {
    const [showSolution, setShowSolution] = useState(false);

    return (
        <div className="bg-brand-surface p-6 rounded-xl shadow-lg transition-all duration-300">
            <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-3">
                    <span className="bg-brand-primary text-brand-text-primary text-xs font-bold px-2 py-1 rounded-full">{question.year}</span>
                    <span className="bg-brand-secondary text-white text-xs font-bold px-2 py-1 rounded-full">{question.examType}</span>
                </div>
                <p className="text-sm font-semibold text-brand-accent">{question.subject} - {question.chapter}</p>
            </div>
            <p className="text-brand-text-primary my-4">{question.questionText}</p>
            <div className="space-y-2 mb-4">
                {question.options.map(opt => (
                    <div key={opt.key} className="bg-brand-primary p-3 rounded-lg text-sm">
                        <span className="font-bold mr-2">{opt.key.toUpperCase()}.</span>{opt.text}
                    </div>
                ))}
            </div>
            <button
                onClick={() => setShowSolution(!showSolution)}
                className="bg-brand-accent bg-opacity-20 text-brand-accent font-semibold py-2 px-4 rounded-lg hover:bg-opacity-30 transition-colors text-sm"
            >
                {showSolution ? 'Hide Solution' : 'Show Solution'}
            </button>
            {showSolution && (
                <div className="mt-4 p-4 bg-brand-bg rounded-lg animate-modal-in">
                    <p className="font-bold text-brand-accent mb-2">Correct Option: {question.correctOption.toUpperCase()}</p>
                    <p className="text-brand-text-secondary whitespace-pre-wrap">{question.solutionText}</p>
                </div>
            )}
        </div>
    );
};

const PYQBank: React.FC<PYQBankProps> = ({ pyqs }) => {
    const [selectedSubject, setSelectedSubject] = useState<'All' | PYQ['subject']>('All');
    const [selectedChapter, setSelectedChapter] = useState('All');

    const chapters = useMemo(() => {
        const chapterSet = new Set<string>();
        pyqs.forEach(pyq => {
            if (selectedSubject === 'All' || pyq.subject === selectedSubject) {
                chapterSet.add(pyq.chapter);
            }
        });
        return ['All', ...Array.from(chapterSet).sort()];
    }, [pyqs, selectedSubject]);
    
    // Reset chapter filter when subject changes
    React.useEffect(() => {
        setSelectedChapter('All');
    }, [selectedSubject]);

    const filteredPyqs = useMemo(() => {
        return pyqs.filter(pyq => {
            const subjectMatch = selectedSubject === 'All' || pyq.subject === selectedSubject;
            const chapterMatch = selectedChapter === 'All' || pyq.chapter === selectedChapter;
            return subjectMatch && chapterMatch;
        });
    }, [pyqs, selectedSubject, selectedChapter]);

    const subjects: PYQ['subject'][] = ['Physics', 'Chemistry', 'Mathematics'];

    return (
        <div className="p-8">
            <div className="bg-brand-surface p-4 rounded-xl shadow-lg mb-8 sticky top-0 z-10">
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1">
                        <label htmlFor="subject-filter" className="block text-sm font-medium text-brand-text-secondary mb-1">Subject</label>
                        <select
                            id="subject-filter"
                            value={selectedSubject}
                            onChange={e => setSelectedSubject(e.target.value as PYQ['subject'])}
                            className="w-full bg-brand-primary border-transparent rounded-md p-2 focus:ring-2 focus:ring-brand-accent focus:outline-none"
                        >
                            <option value="All" className="bg-zinc-800 text-brand-text-primary">All Subjects</option>
                            {subjects.map(s => <option key={s} value={s} className="bg-zinc-800 text-brand-text-primary">{s}</option>)}
                        </select>
                    </div>
                    <div className="flex-1">
                        <label htmlFor="chapter-filter" className="block text-sm font-medium text-brand-text-secondary mb-1">Chapter</label>
                        <select
                            id="chapter-filter"
                            value={selectedChapter}
                            onChange={e => setSelectedChapter(e.target.value)}
                            className="w-full bg-brand-primary border-transparent rounded-md p-2 focus:ring-2 focus:ring-brand-accent focus:outline-none"
                        >
                            {chapters.map(c => <option key={c} value={c} className="bg-zinc-800 text-brand-text-primary">{c}</option>)}
                        </select>
                    </div>
                </div>
            </div>

            {filteredPyqs.length > 0 ? (
                <div className="space-y-6">
                    {filteredPyqs.map(pyq => <QuestionCard key={pyq.id} question={pyq} />)}
                </div>
            ) : (
                <div className="text-center py-16 bg-brand-surface rounded-lg">
                     <p className="text-brand-text-secondary">No questions found for the selected filters. Try a different combination!</p>
                </div>
            )}
        </div>
    );
};

export default PYQBank;