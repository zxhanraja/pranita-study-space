
import React, { useState, useMemo } from 'react';
import { Formula, Video } from '../types';

interface FormulaLibraryProps {
    formulas: Formula[];
    videos: Video[];
}

type SubjectFilter = 'All' | 'Physics' | 'Chemistry' | 'Mathematics';

const FormulaDisplay: React.FC<{ formulas: Formula[] }> = ({ formulas }) => (
    <div className="space-y-4">
        {formulas.map(f => (
            <div key={f.id} className="bg-brand-surface p-4 rounded-lg">
                <p className="font-bold text-brand-accent">{f.formula}</p>
                <p className="text-sm text-brand-text-secondary">{f.explanation}</p>
            </div>
        ))}
    </div>
);

const VideoDisplay: React.FC<{ videos: Video[] }> = ({ videos }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {videos.map(v => (
            <a key={v.id} href={v.url} target="_blank" rel="noopener noreferrer" className="bg-brand-surface p-4 rounded-lg hover:bg-brand-primary transition-colors group">
                <p className="font-bold group-hover:text-brand-accent">{v.title}</p>
                <p className="text-sm text-brand-text-secondary">{v.channel} - {v.chapter}</p>
            </a>
        ))}
    </div>
);

const FormulaLibrary: React.FC<FormulaLibraryProps> = ({ formulas, videos }) => {
    const [activeTab, setActiveTab] = useState<'Formulas' | 'Videos'>('Formulas');
    const [subjectFilter, setSubjectFilter] = useState<SubjectFilter>('All');

    const filteredFormulas = useMemo(() => {
        return formulas.filter(f => subjectFilter === 'All' || f.subject === subjectFilter);
    }, [formulas, subjectFilter]);

    const filteredVideos = useMemo(() => {
        return videos.filter(v => subjectFilter === 'All' || v.subject === subjectFilter);
    }, [videos, subjectFilter]);

    const subjects: SubjectFilter[] = ['All', 'Physics', 'Chemistry', 'Mathematics'];

    return (
        <div className="p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                     <div className="flex space-x-1 bg-brand-surface p-1.5 rounded-xl">
                        {(['Formulas', 'Videos'] as const).map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`w-full text-center px-6 py-2.5 rounded-lg font-semibold transition-colors duration-300 ${
                                    activeTab === tab
                                        ? 'bg-brand-accent text-white'
                                        : 'text-brand-text-secondary hover:bg-brand-primary'
                                }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                     <div>
                        <select
                            value={subjectFilter}
                            onChange={e => setSubjectFilter(e.target.value as SubjectFilter)}
                            className="bg-brand-surface border-transparent rounded-md p-2 focus:ring-2 focus:ring-brand-accent focus:outline-none"
                        >
                            {subjects.map(s => <option key={s} value={s} className="bg-zinc-800 text-brand-text-primary">{s === 'All' ? 'All Subjects' : s}</option>)}
                        </select>
                    </div>
                </div>

                <div className="animate-modal-in">
                    {activeTab === 'Formulas' ? <FormulaDisplay formulas={filteredFormulas} /> : <VideoDisplay videos={filteredVideos} />}
                     {(activeTab === 'Formulas' && filteredFormulas.length === 0) && <p className="text-center text-brand-text-secondary mt-8">No formulas found for this filter.</p>}
                    {(activeTab === 'Videos' && filteredVideos.length === 0) && <p className="text-center text-brand-text-secondary mt-8">No videos found for this filter.</p>}
                </div>
            </div>
        </div>
    );
};

export default FormulaLibrary;