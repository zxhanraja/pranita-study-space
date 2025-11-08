



import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Exam, Subject } from '../types';
import { PlusIcon, MoreHorizIcon, EditIcon, TrashIcon } from './icons/Icon';
import Modal from './Modal';

interface ExamTrackerProps {
  exams: Exam[];
  subjects: Subject[];
  onAddExam: (title: string, subjectId: string, date: string) => Promise<void>;
  onUpdateExam: (id: string, updates: Partial<Exam>) => Promise<void>;
  onDeleteExam: (id: string) => Promise<void>;
}

const Countdown: React.FC<{ date: string }> = ({ date }) => {
    const calculateTimeLeft = useCallback(() => {
        const difference = +new Date(date) - +new Date();
        let timeLeft: { [key: string]: number } = {};

        if (difference > 0) {
            timeLeft = {
                days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                mins: Math.floor((difference / 1000 / 60) % 60),
                secs: Math.floor((difference / 1000) % 60)
            };
        }
        return timeLeft;
    }, [date]);

    const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

    useEffect(() => {
        const timer = setTimeout(() => {
            setTimeLeft(calculateTimeLeft());
        }, 1000);
        return () => clearTimeout(timer);
    });

    const timeUnits = ['days', 'hours', 'mins', 'secs'];
    
    if (!Object.keys(timeLeft).length) {
        return <span className="text-2xl font-bold text-green-400">Exam day has arrived! Good luck!</span>;
    }

    return (
        <div className="flex space-x-3 sm:space-x-4 justify-center">
            {timeUnits.map(unit => (
                <div key={unit} className="flex flex-col items-center text-center">
                    <div className="bg-black/20 w-16 h-16 sm:w-20 sm:h-20 rounded-lg flex items-center justify-center">
                        <span className="text-3xl sm:text-4xl font-bold text-brand-text-primary">
                            {String(timeLeft[unit] || 0).padStart(2, '0')}
                        </span>
                    </div>
                    <span className="text-xs uppercase text-brand-text-secondary mt-2">{unit}</span>
                </div>
            ))}
        </div>
    );
}


const ExamTracker: React.FC<ExamTrackerProps> = ({ exams, subjects, onAddExam, onUpdateExam, onDeleteExam }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingExam, setEditingExam] = useState<Exam | null>(null);
    
    const [newExamTitle, setNewExamTitle] = useState('');
    const [selectedSubject, setSelectedSubject] = useState('');
    const [examDate, setExamDate] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const [menuOpenFor, setMenuOpenFor] = useState<string | null>(null);
    const menuRef = useRef<HTMLDivElement>(null);

    const upcomingExams = exams.filter(e => new Date(e.date) >= new Date());

    // Effect to close menu on outside click
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setMenuOpenFor(null);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Effect to populate form when editing
    useEffect(() => {
        if (editingExam) {
            setNewExamTitle(editingExam.title);
            setSelectedSubject(editingExam.subjectId);
            setExamDate(editingExam.date);
        }
    }, [editingExam]);

    const openAddModal = () => {
        setEditingExam(null);
        setNewExamTitle('');
        setSelectedSubject(subjects[0]?.id || '');
        setExamDate('');
        setIsModalOpen(true);
    };

    const openEditModal = (exam: Exam) => {
        setEditingExam(exam);
        setIsModalOpen(true);
        setMenuOpenFor(null);
    }
    
    const closeModal = () => {
        setIsModalOpen(false);
        setEditingExam(null);
    }

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newExamTitle.trim() || !selectedSubject || !examDate) return;
        setIsSubmitting(true);
        
        if (editingExam) {
            await onUpdateExam(editingExam.id, {
                title: newExamTitle,
                subjectId: selectedSubject,
                date: examDate,
            });
        } else {
            await onAddExam(newExamTitle, selectedSubject, examDate);
        }
        
        setIsSubmitting(false);
        closeModal();
    };

    return (
        <div className="p-4 md:p-8">
            <div>
                <div className="flex justify-end mb-6">
                    <button
                        onClick={openAddModal}
                        disabled={subjects.length === 0}
                        className="bg-brand-accent text-black font-bold py-2 px-4 rounded-lg flex items-center hover:bg-yellow-300 transition-colors disabled:bg-white/10 disabled:cursor-not-allowed"
                    >
                        <PlusIcon className="w-5 h-5 mr-2" />
                        Add Exam
                    </button>
                </div>

                <div className="space-y-8">
                    {upcomingExams.length > 0 ? (
                        upcomingExams.map(exam => (
                            <div key={exam.id} className="bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-xl shadow-lg">
                                <div className="flex justify-between items-start mb-6">
                                    <h2 className="text-xl font-bold text-brand-text-primary pr-4">{exam.title}</h2>
                                    <div className="relative">
                                        <button onClick={() => setMenuOpenFor(menuOpenFor === exam.id ? null : exam.id)} className="text-brand-text-secondary hover:text-brand-text-primary">
                                            <MoreHorizIcon className="w-6 h-6" />
                                        </button>
                                        {menuOpenFor === exam.id && (
                                            <div ref={menuRef} className="absolute right-0 mt-2 w-36 bg-zinc-800 border border-white/10 rounded-md shadow-lg z-10 animate-modal-in">
                                                <button
                                                    onClick={() => openEditModal(exam)}
                                                    className="flex items-center w-full px-4 py-2 text-sm text-left text-brand-text-primary hover:bg-white/10 rounded-t-md"
                                                >
                                                    <EditIcon className="w-4 h-4 mr-3" />
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        onDeleteExam(exam.id);
                                                        setMenuOpenFor(null);
                                                    }}
                                                    className="flex items-center w-full px-4 py-2 text-sm text-left text-red-400 hover:bg-white/10 rounded-b-md"
                                                >
                                                    <TrashIcon className="w-4 h-4 mr-3" />
                                                    Delete
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="flex flex-col items-center space-y-6">
                                     <div className="flex items-center gap-2">
                                        <span className="text-sm font-medium text-brand-text-secondary">Status:</span>
                                        <span className="bg-cyan-500/20 text-cyan-400 text-xs font-semibold px-2.5 py-1 rounded-full">
                                            Upcoming
                                        </span>
                                    </div>
                                    <Countdown date={exam.date} />
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-16 bg-white/5 backdrop-blur-md border border-white/10 rounded-lg">
                            <p className="text-brand-text-secondary">No upcoming exams. Plan your next one!</p>
                        </div>
                    )}
                </div>
            </div>

            <Modal title={editingExam ? "Edit Exam" : "Add New Exam"} isOpen={isModalOpen} onClose={closeModal}>
                <form onSubmit={handleFormSubmit}>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-brand-text-secondary mb-1">Exam Title</label>
                            <input type="text" value={newExamTitle} onChange={e => setNewExamTitle(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded p-2" required />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-brand-text-secondary mb-1">Subject</label>
                            <select value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded p-2" required>
                                <option value="" disabled className="bg-zinc-800 text-gray-500">Select subject</option>
                                {subjects.map(s => <option key={s.id} value={s.id} className="bg-zinc-800 text-brand-text-primary">{s.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-brand-text-secondary mb-1">Date</label>
                            <input type="date" value={examDate} onChange={e => setExamDate(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded p-2" required />
                        </div>
                    </div>
                    <div className="mt-6">
                        <button type="submit" disabled={isSubmitting} className="w-full bg-brand-accent text-black font-bold py-3 rounded-lg disabled:bg-white/10">
                            {isSubmitting ? 'Saving...' : (editingExam ? 'Save Changes' : 'Add Exam')}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default ExamTracker;