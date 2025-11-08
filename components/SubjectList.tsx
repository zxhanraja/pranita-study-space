import React, { useState } from 'react';
import { Subject } from '../types';
import { PlusIcon, TrashIcon } from './icons/Icon';
import Modal from './Modal';

interface SubjectListProps {
  subjects: Subject[];
  onAddSubject: (name: string, color: string) => Promise<void>;
  onDeleteSubject: (id: string) => Promise<void>;
}

const SubjectList: React.FC<SubjectListProps> = ({ subjects, onAddSubject, onDeleteSubject }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectColor, setNewSubjectColor] = useState('#ef4444');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const colors = [
    '#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e', '#10b981',
    '#06b6d4', '#3b82f6', '#8b5cf6', '#d946ef', '#ec4899', '#78716c'
  ];

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjectName.trim()) return;
    setIsSubmitting(true);
    await onAddSubject(newSubjectName, newSubjectColor);
    setIsSubmitting(false);
    setNewSubjectName('');
    setNewSubjectColor('#ef4444');
    setIsModalOpen(false);
  };

  return (
    <div className="p-8">
      <div className="flex justify-end mb-6">
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-brand-accent text-white font-bold py-2 px-4 rounded-lg flex items-center hover:bg-opacity-80 transition-colors"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Add Subject
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subjects.map(subject => (
          <div key={subject.id} className="bg-brand-surface rounded-lg shadow-lg p-5 flex justify-between items-center">
            <div className="flex items-center">
              <span className="w-4 h-4 rounded-full mr-4" style={{ backgroundColor: subject.color }}></span>
              <span className="font-semibold text-lg text-brand-text-primary">{subject.name}</span>
            </div>
            <button
              onClick={() => onDeleteSubject(subject.id)}
              className="text-brand-text-secondary hover:text-red-500 transition-colors"
            >
              <TrashIcon className="w-5 h-5" />
            </button>
          </div>
        ))}
        {subjects.length === 0 && (
             <div className="col-span-full text-center py-16 bg-brand-surface rounded-lg">
                <p className="text-brand-text-secondary">No subjects yet. Add one to get started!</p>
            </div>
        )}
      </div>

      <Modal title="Add New Subject" isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <form onSubmit={handleAddSubject}>
          <div className="space-y-6">
            <div>
              <label htmlFor="subject-name" className="block text-sm font-medium text-brand-text-secondary mb-1">
                Subject Name
              </label>
              <input
                type="text"
                id="subject-name"
                value={newSubjectName}
                onChange={(e) => setNewSubjectName(e.target.value)}
                className="w-full bg-brand-primary border-transparent rounded-md p-2 focus:ring-2 focus:ring-brand-accent focus:outline-none"
                placeholder="e.g., Quantum Physics"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-brand-text-secondary mb-2">
                Color
              </label>
              <div className="flex flex-wrap gap-3">
                {colors.map(color => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setNewSubjectColor(color)}
                    className={`w-8 h-8 rounded-full transition-transform transform hover:scale-110 ${newSubjectColor === color ? 'ring-2 ring-offset-2 ring-offset-brand-surface ring-brand-accent' : ''}`}
                    style={{ backgroundColor: color }}
                  ></button>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-8">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-brand-accent text-white font-bold py-3 rounded-lg hover:bg-opacity-80 transition-colors disabled:bg-brand-primary disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Adding...' : 'Add Subject'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default SubjectList;
