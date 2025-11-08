

import React, { useState, useRef } from 'react';
import { Resource, Subject } from '../types';
import { PlusIcon, TrashIcon } from './icons/Icon';
import Modal from './Modal';

interface ResourceHubProps {
  resources: Resource[];
  subjects: Subject[];
  onAddResource: (title: string, subjectId: string, file: File) => Promise<void>;
  onDeleteResource: (resource: Resource) => Promise<void>;
}

const ResourceHub: React.FC<ResourceHubProps> = ({ resources, subjects, onAddResource, onDeleteResource }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newResourceTitle, setNewResourceTitle] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      if (file.type.startsWith('image/')) {
        setPreviewUrl(URL.createObjectURL(file));
      } else {
        setPreviewUrl(null);
      }
    }
  };
  
  const resetForm = () => {
    setNewResourceTitle('');
    setSelectedSubject('');
    setSelectedFile(null);
    setPreviewUrl(null);
    if(fileInputRef.current) fileInputRef.current.value = "";
  }

  const handleAddResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newResourceTitle.trim() || !selectedSubject || !selectedFile) return;
    setIsSubmitting(true);
    await onAddResource(newResourceTitle, selectedSubject, selectedFile);
    setIsSubmitting(false);
    resetForm();
    setIsModalOpen(false);
  };

  return (
    <div className="p-4 md:p-8">
      <div className="flex justify-end mb-6">
        <button
          onClick={() => {
            resetForm();
            setSelectedSubject(subjects[0]?.id || '');
            setIsModalOpen(true);
          }}
          disabled={subjects.length === 0}
          className="bg-brand-accent text-black font-bold py-2 px-4 rounded-lg flex items-center hover:bg-yellow-300 transition-colors disabled:bg-white/10 disabled:cursor-not-allowed"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Add Resource
        </button>
      </div>
       {subjects.length === 0 && <p className="text-center text-brand-text-secondary">Please add a subject before adding resources.</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {resources.map(resource => {
          const subject = subjects.find(s => s.id === resource.subjectId);
          return (
            <div key={resource.id} className="bg-white/5 backdrop-blur-md border border-white/10 rounded-lg shadow-lg overflow-hidden group relative">
              <a href={resource.fileUrl} target="_blank" rel="noopener noreferrer" className="block h-40 bg-black/20 flex items-center justify-center">
                 {resource.fileUrl.match(/\.(jpeg|jpg|gif|png|webp)$/) != null ? (
                    <img src={resource.fileUrl} alt={resource.title} className="w-full h-full object-cover"/>
                 ) : (
                    <div className="text-brand-text-secondary p-4 text-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0011.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                        <p className="mt-2 text-xs truncate">{resource.title}</p>
                    </div>
                 )}
              </a>
              <div className="p-4">
                <h4 className="font-bold text-brand-text-primary truncate">{resource.title}</h4>
                {subject && <p className="text-sm text-brand-text-secondary">{subject.name}</p>}
              </div>
              <button
                    onClick={() => onDeleteResource(resource)}
                    className="absolute top-2 right-2 bg-black bg-opacity-50 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label={`Delete ${resource.title}`}
                >
                    <TrashIcon className="w-4 h-4" />
                </button>
            </div>
          );
        })}
         {resources.length === 0 && subjects.length > 0 && (
             <div className="col-span-full text-center py-16 bg-white/5 backdrop-blur-md border border-white/10 rounded-lg">
                <p className="text-brand-text-secondary">No resources yet. Upload your first file!</p>
            </div>
        )}
      </div>

      <Modal title="Add New Resource" isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <form onSubmit={handleAddResource}>
          <div className="space-y-4">
            <div>
              <label htmlFor="res-title" className="block text-sm font-medium text-brand-text-secondary mb-1">Title</label>
              <input type="text" id="res-title" value={newResourceTitle} onChange={(e) => setNewResourceTitle(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-md p-2" required />
            </div>
            <div>
              <label htmlFor="res-subject" className="block text-sm font-medium text-brand-text-secondary mb-1">Subject</label>
              <select id="res-subject" value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-md p-2" required>
                 <option value="" disabled className="bg-zinc-800 text-gray-500">Select a subject</option>
                 {subjects.map(s => <option key={s.id} value={s.id} className="bg-zinc-800 text-brand-text-primary">{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-brand-text-secondary mb-1">File</label>
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-white/10 border-dashed rounded-md">
                <div className="space-y-1 text-center">
                  {previewUrl ? (
                    <img src={previewUrl} alt="Preview" className="mx-auto h-24 w-auto rounded-md" />
                  ) : (
                    <svg className="mx-auto h-12 w-12 text-brand-text-secondary" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  )}
                  <div className="flex text-sm text-brand-text-secondary">
                    <label htmlFor="file-upload" className="relative cursor-pointer bg-black/20 rounded-md font-medium text-brand-accent hover:text-opacity-80 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-brand-accent px-2">
                      <span>Upload a file</span>
                      <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} ref={fileInputRef} required />
                    </label>
                    <p className="pl-1">or drag and drop</p>
                  </div>
                  <p className="text-xs text-brand-text-secondary">{selectedFile ? selectedFile.name : 'PNG, JPG, PDF up to 10MB'}</p>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-6">
            <button type="submit" disabled={isSubmitting} className="w-full bg-brand-accent text-black font-bold py-3 rounded-lg disabled:bg-white/10">
              {isSubmitting ? 'Uploading...' : 'Add Resource'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ResourceHub;