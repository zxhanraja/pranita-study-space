

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Note, Subject } from '../types';
import { PlusIcon, TrashIcon, ChevronRightIcon } from './icons/Icon';

interface SubjectNotesProps {
  notes: Note[];
  subjects: Subject[];
  onAddNote: (title: string, content: string, subjectId: string) => Promise<Note | undefined>;
  onUpdateNote: (id: string, updates: Partial<Note>) => Promise<void>;
  onDeleteNote: (id: string) => Promise<void>;
}

// Internal NoteEditor Component
const NoteEditor: React.FC<{
    selectedSubject: Subject;
    selectedNote: Note;
    onSave: (id: string, updates: Partial<Note>) => void;
    onBack: () => void;
}> = ({ selectedSubject, selectedNote, onSave, onBack }) => {
    const [title, setTitle] = useState(selectedNote.title);
    const [content, setContent] = useState(selectedNote.content);
    const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');
    const autoSaveTimerRef = useRef<number | null>(null);

    const handleSave = useCallback(async () => {
        if (!selectedNote) return;
        setSaveStatus('saving');
        await onSave(selectedNote.id, { title, content });
        setSaveStatus('saved');
    }, [onSave, selectedNote, title, content]);

    // Auto-save logic
    useEffect(() => {
        if (title !== selectedNote.title || content !== selectedNote.content) {
            setSaveStatus('unsaved');

            // Clear previous timer to debounce
            if (autoSaveTimerRef.current) {
                clearTimeout(autoSaveTimerRef.current);
            }

            const timerId = window.setTimeout(() => {
                handleSave();
            }, 2000); // Auto-save after 2 seconds of inactivity
            autoSaveTimerRef.current = timerId;

            return () => clearTimeout(timerId);
        }
    }, [title, content, selectedNote, handleSave]);
    
    // Update local state if the note prop changes from outside
    useEffect(() => {
        setTitle(selectedNote.title);
        setContent(selectedNote.content);
        setSaveStatus('saved');
    }, [selectedNote]);

    const handleManualSave = () => {
        // Clear any pending auto-save to prevent double notification
        if (autoSaveTimerRef.current) {
            clearTimeout(autoSaveTimerRef.current);
            autoSaveTimerRef.current = null;
        }
        handleSave();
    };


    return (
        <div className="animate-modal-in">
            <div className="mb-6">
                <div className="flex justify-between items-center mb-4">
                     <button onClick={onBack} className="text-brand-accent font-semibold hover:underline flex items-center text-sm sm:text-base">
                        &larr; Back to Notes
                    </button>
                    <button onClick={handleManualSave} className="bg-brand-accent text-black font-bold py-2 px-4 sm:px-6 rounded-lg hover:bg-yellow-300 transition-colors text-sm sm:text-base">
                        {saveStatus === 'saving' ? 'Saving...' : (saveStatus === 'unsaved' ? 'Save Changes' : 'Saved')}
                    </button>
                </div>
                <h1 className="text-xl sm:text-2xl font-bold text-brand-text-primary break-words">
                    {selectedSubject.name} Notes
                </h1>
            </div>

            <div className="bg-white/5 backdrop-blur-md border border-white/10 p-2 rounded-xl shadow-lg">
                 <input
                    type="text"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="Note Title"
                    className="w-full bg-transparent text-xl sm:text-2xl font-bold mb-2 p-2 focus:outline-none text-brand-text-primary"
                />
                <textarea
                    value={content}
                    onChange={e => setContent(e.target.value)}
                    placeholder="Start writing your notes here..."
                    className="w-full h-[60vh] bg-transparent rounded-md p-4 focus:outline-none text-brand-text-primary leading-8"
                    style={{
                       backgroundImage: 'linear-gradient(to bottom, rgba(255, 255, 255, 0.1) 1px, transparent 1px)',
                       backgroundSize: '100% 2rem',
                       lineHeight: '2rem',
                    }}
                />
            </div>
        </div>
    );
};


const SubjectNotes: React.FC<SubjectNotesProps> = ({ notes, subjects, onAddNote, onUpdateNote, onDeleteNote }) => {
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  
  const handleAddNote = async () => {
      if (!selectedSubject) return;
      const newNoteTitle = `New Note - ${new Date().toLocaleDateString()}`;
      const newNote = await onAddNote(newNoteTitle, '', selectedSubject.id);
      if (newNote) {
        setSelectedNote(newNote);
      }
  }

  useEffect(() => {
    if (notes && selectedNote) {
        const refreshedNote = notes.find(n => n.id === selectedNote.id);
        if (refreshedNote) {
            // This ensures our editor has the latest version if it's updated elsewhere
            if (refreshedNote.content !== selectedNote.content || refreshedNote.title !== selectedNote.title) {
                 setSelectedNote(refreshedNote);
            }
        } else {
            setSelectedNote(null);
        }
    }
  }, [notes, selectedNote]);

  // View: Note Editor
  if (selectedSubject && selectedNote) {
      return (
          <div className="p-4 md:p-8">
              <NoteEditor 
                selectedSubject={selectedSubject} 
                selectedNote={selectedNote} 
                onSave={onUpdateNote} 
                onBack={() => setSelectedNote(null)} 
              />
          </div>
      );
  }
  
  // View: Notes list for a selected subject
  if (selectedSubject) {
      const subjectNotes = notes
        .filter(n => n.subjectId === selectedSubject.id)
        .sort((a,b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());

      return (
          <div className="p-4 md:p-8">
              <div className="flex items-center mb-6">
                <button onClick={() => setSelectedSubject(null)} className="text-brand-accent font-semibold hover:underline mr-6">
                    &larr; Back to Subjects
                </button>
              </div>
              <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl shadow-lg p-6">
                <div className="flex justify-between items-center mb-4">
                    <h1 className="text-2xl sm:text-3xl font-bold">{selectedSubject.name} Notes</h1>
                     <button onClick={handleAddNote} className="bg-brand-accent text-black font-bold py-2 px-4 rounded-lg flex items-center hover:bg-yellow-300 transition-colors">
                        <PlusIcon className="w-5 h-5 mr-2" />
                        Add Note
                    </button>
                </div>
                 <div className="space-y-3">
                    {subjectNotes.length > 0 ? 
                        subjectNotes.map(note => (
                            <div key={note.id} className="bg-white/5 p-4 rounded-lg flex justify-between items-center group">
                                <button className="font-semibold text-left flex-1 hover:text-brand-accent truncate" onClick={() => setSelectedNote(note)}>
                                  {note.title}
                                </button>
                                <button onClick={() => onDeleteNote(note.id)} className="text-brand-text-secondary hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity ml-4">
                                    <TrashIcon className="w-5 h-5" />
                                </button>
                            </div>
                        )) : 
                        <div className="text-center py-10">
                            <p className="text-brand-text-secondary">No notes for {selectedSubject.name} yet. Add one!</p>
                        </div>
                    }
                </div>
              </div>
          </div>
      );
  }

  // View: Subject List (Default)
  return (
    <div className="p-4 md:p-8">
      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl shadow-lg p-6">
        <div className="flex justify-between items-center mb-4 border-b border-white/10 pb-4">
            <h1 className="text-2xl sm:text-3xl font-bold">Subject Notes</h1>
            <p className="text-brand-text-secondary hidden sm:block">Select a subject to begin</p>
        </div>
        <div className="space-y-2">
            {subjects.length > 0 ? subjects.map(subject => (
                <button 
                    key={subject.id} 
                    onClick={() => setSelectedSubject(subject)}
                    className="w-full text-left p-4 rounded-lg transition-colors flex justify-between items-center hover:bg-white/5"
                >
                    <div className="flex items-center">
                         <span className="w-3 h-3 rounded-full mr-4 flex-shrink-0" style={{ backgroundColor: subject.color }}></span>
                         <span className="font-semibold text-lg">{subject.name}</span>
                    </div>
                    <ChevronRightIcon className="w-6 h-6 text-brand-text-secondary" />
                </button>
            )) : <p className="text-brand-text-secondary p-4 text-center">No subjects found. Please add subjects via the To-Do List or other sections to get started.</p>}
        </div>
      </div>
    </div>
  );
};

export default SubjectNotes;