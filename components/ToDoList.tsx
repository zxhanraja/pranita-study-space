

import React, { useState, useEffect } from 'react';
import { Task, Subject, TaskStatus } from '../types';
import { PlusIcon, TrashIcon, EditIcon, BellIcon, BellSlashIcon } from './icons/Icon';
import Modal from './Modal';
import { useTaskNotifications } from '../hooks/useTaskNotifications';
import { useToast } from '../contexts/ToastContext';

interface ToDoListProps {
  tasks: Task[];
  subjects: Subject[];
  onAddTask: (text: string, subjectId: string, dueDate?: string, dueTime?: string, reminderSet?: boolean) => Promise<Task | undefined>;
  onUpdateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  onDeleteTask: (id: string) => Promise<void>;
}

const TaskCard: React.FC<{ 
    task: Task; 
    subject?: Subject;
    onDelete: () => void;
    onEdit: () => void;
    onToggleReminder: () => void;
    onDragStart: (e: React.DragEvent<HTMLDivElement>, taskId: string) => void; 
}> = ({ task, subject, onDelete, onEdit, onToggleReminder, onDragStart }) => {
    
    const formatTime = (time: string) => {
        const [hour, minute] = time.split(':');
        const hourNum = parseInt(hour, 10);
        const ampm = hourNum >= 12 ? 'PM' : 'AM';
        const formattedHour = hourNum % 12 || 12;
        return `${formattedHour}:${minute} ${ampm}`;
    }

    return (
        <div 
            draggable
            onDragStart={(e) => onDragStart(e, task.id)}
            className="bg-white/5 backdrop-blur-md border border-white/10 p-4 rounded-lg shadow-md mb-4 cursor-grab active:cursor-grabbing group"
            aria-roledescription="Draggable task card"
        >
            <p className="text-brand-text-primary font-medium flex-1 pr-2 mb-2">{task.text}</p>
            
            <div className="flex justify-between items-center">
                <div className="flex-1">
                    {subject && (
                        <div className="flex items-center">
                            <span className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: subject.color }} aria-hidden="true"></span>
                            <span className="text-sm text-brand-text-secondary">{subject.name}</span>
                        </div>
                    )}
                    {task.dueDate && (
                         <p className="text-xs text-brand-text-secondary mt-1">
                            Due: {new Date(task.dueDate + 'T00:00:00').toLocaleDateString()}
                            {task.dueTime && ` at ${formatTime(task.dueTime)}`}
                         </p>
                    )}
                </div>

                <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={onToggleReminder} aria-label={task.reminderSet ? "Cancel reminder" : "Set reminder"} className="text-brand-text-secondary hover:text-brand-accent transition-colors">
                        {task.reminderSet ? <BellIcon className="w-5 h-5"/> : <BellSlashIcon className="w-5 h-5"/>}
                    </button>
                     <button onClick={onEdit} aria-label={`Edit task: ${task.text}`} className="text-brand-text-secondary hover:text-brand-accent transition-colors">
                        <EditIcon className="w-5 h-5"/>
                    </button>
                    <button onClick={onDelete} aria-label={`Delete task: ${task.text}`} className="text-brand-text-secondary hover:text-red-500 transition-colors">
                        <TrashIcon className="w-5 h-5"/>
                    </button>
                </div>
            </div>
        </div>
    );
};


const ToDoList: React.FC<ToDoListProps> = ({ tasks, subjects, onAddTask, onUpdateTask, onDeleteTask }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Form state
  const [taskText, setTaskText] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [reminderSet, setReminderSet] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [draggedOverColumn, setDraggedOverColumn] = useState<TaskStatus | null>(null);

  const { scheduleNotification, cancelNotification } = useTaskNotifications();
  const { addToast } = useToast();

  useEffect(() => {
    // Populate form when editing a task
    if (editingTask && isModalOpen) {
        setTaskText(editingTask.text);
        setSelectedSubject(editingTask.subjectId);
        setDueDate(editingTask.dueDate || '');
        setDueTime(editingTask.dueTime || '');
        setReminderSet(editingTask.reminderSet || false);
    }
  }, [editingTask, isModalOpen]);

  const resetForm = () => {
    setTaskText('');
    setSelectedSubject(subjects[0]?.id || '');
    setDueDate('');
    setDueTime('');
    setReminderSet(false);
    setIsSubmitting(false);
  };

  const handleOpenAddModal = () => {
    setEditingTask(null);
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTask(null);
    resetForm();
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskText.trim() || !selectedSubject) return;

    setIsSubmitting(true);

    if (editingTask) {
        // Update logic
        const updates: Partial<Task> = {
            text: taskText,
            subjectId: selectedSubject,
            dueDate: dueDate || undefined,
            dueTime: dueTime || undefined,
            reminderSet: reminderSet,
        };
        await onUpdateTask(editingTask.id, updates);
        
        const updatedTask = { ...editingTask, ...updates };

        // Handle notification changes
        if (reminderSet && (!editingTask.reminderSet || editingTask.dueDate !== dueDate || editingTask.dueTime !== dueTime)) {
            await scheduleNotification(updatedTask);
        } else if (!reminderSet && editingTask.reminderSet) {
            cancelNotification(editingTask.id);
        }

    } else {
        // Add logic
        const newTask = await onAddTask(taskText, selectedSubject, dueDate || undefined, dueTime || undefined, reminderSet);
        if (newTask && reminderSet) {
            await scheduleNotification(newTask);
        }
    }
    
    setIsSubmitting(false);
    handleCloseModal();
  };
  
  const handleToggleReminder = async (task: Task) => {
      if (task.reminderSet) {
          cancelNotification(task.id);
          onUpdateTask(task.id, { reminderSet: false });
      } else {
          if (!task.dueDate || !task.dueTime) {
              addToast('Please edit the task to add a due date and time before setting a reminder.', 'info');
              handleOpenEditModal(task);
              return;
          }
          const success = await scheduleNotification(task);
          if (success) {
              onUpdateTask(task.id, { reminderSet: true });
          }
      }
  };

  const handleDelete = (task: Task) => {
      if (task.reminderSet) {
          cancelNotification(task.id);
      }
      onDeleteTask(task.id);
  }

  const columns = Object.values(TaskStatus);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, taskId: string) => {
    e.dataTransfer.setData("taskId", taskId);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, status: TaskStatus) => {
    e.preventDefault();
    setDraggedOverColumn(status);
  };
  
  const handleDragLeave = () => {
      setDraggedOverColumn(null);
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, newStatus: TaskStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData("taskId");
    const task = tasks.find(t => t.id === taskId);
    if (task && task.status !== newStatus) {
        const updates: Partial<Task> = { 
            status: newStatus,
            isCompleted: newStatus === TaskStatus.Done
        };
        if (newStatus === TaskStatus.Done && task.reminderSet) {
            updates.reminderSet = false;
            cancelNotification(taskId);
        }
        onUpdateTask(taskId, updates);
    }
    setDraggedOverColumn(null);
  };

  const placeholderText: { [key in TaskStatus]: string } = {
    [TaskStatus.ToDo]: "Nothing to do! Click 'Add Task' to get started.",
    [TaskStatus.InProgress]: "Drag a task here to start working on it.",
    [TaskStatus.Done]: "Drag a task here to mark it as complete."
  };

  return (
    <div className="p-4 md:p-8">
      <div className="flex justify-end mb-6">
        <button
          onClick={handleOpenAddModal}
          disabled={subjects.length === 0}
          className="bg-brand-accent text-black font-bold py-2 px-4 rounded-lg flex items-center hover:bg-yellow-300 transition-colors disabled:bg-white/10 disabled:cursor-not-allowed"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Add Task
        </button>
      </div>
      {subjects.length === 0 && <p className="text-center text-brand-text-secondary">Please add a subject before adding tasks.</p>}
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {columns.map(status => {
            const tasksInColumn = tasks.filter(t => t.status === status);
            return (
                <div 
                    key={status} 
                    className={`bg-white/5 backdrop-blur-md border border-white/10 p-4 rounded-lg transition-colors duration-200 ${draggedOverColumn === status ? 'bg-white/10' : ''}`}
                    onDragOver={(e) => handleDragOver(e, status)}
                    onDrop={(e) => handleDrop(e, status)}
                    onDragLeave={handleDragLeave}
                    aria-label={`${status} tasks column`}
                >
                    <h3 className="font-bold text-lg mb-4 text-brand-accent">{status} ({tasksInColumn.length})</h3>
                    <div className="min-h-[200px] flex">
                        {tasksInColumn.length > 0 ? (
                            <div className="w-full">
                                {tasksInColumn.map(task => (
                                    <TaskCard 
                                        key={task.id}
                                        task={task}
                                        subject={subjects.find(s => s.id === task.subjectId)}
                                        onDelete={() => handleDelete(task)}
                                        onEdit={() => handleOpenEditModal(task)}
                                        onToggleReminder={() => handleToggleReminder(task)}
                                        onDragStart={handleDragStart}
                                    />
                                ))}
                            </div>
                        ) : (
                             <div className="flex items-center justify-center w-full border-2 border-dashed border-white/10 rounded-lg p-4 text-center">
                                <p className="text-brand-text-secondary text-sm">
                                    {placeholderText[status]}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            )
        })}
      </div>

      <Modal title={editingTask ? "Edit Task" : "Add New Task"} isOpen={isModalOpen} onClose={handleCloseModal}>
        <form onSubmit={handleFormSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="task-text" className="block text-sm font-medium text-brand-text-secondary mb-1">Task</label>
              <textarea
                id="task-text"
                value={taskText}
                onChange={(e) => setTaskText(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-md p-2 focus:ring-2 focus:ring-brand-accent focus:outline-none"
                placeholder="e.g., Review lecture notes"
                rows={3}
                required
              />
            </div>
            <div>
              <label htmlFor="task-subject" className="block text-sm font-medium text-brand-text-secondary mb-1">Subject</label>
              <select
                id="task-subject"
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-md p-2 focus:ring-2 focus:ring-brand-accent focus:outline-none"
                required
              >
                <option value="" disabled className="bg-zinc-800 text-gray-500">Select a subject</option>
                {subjects.map(s => <option key={s.id} value={s.id} className="bg-zinc-800 text-brand-text-primary">{s.name}</option>)}
              </select>
            </div>
            <div className="flex gap-4">
                <div className="flex-1">
                    <label htmlFor="task-due-date" className="block text-sm font-medium text-brand-text-secondary mb-1">Due Date</label>
                    <input type="date" id="task-due-date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-md p-2 focus:ring-2 focus:ring-brand-accent focus:outline-none"/>
                </div>
                 <div className="flex-1">
                    <label htmlFor="task-due-time" className="block text-sm font-medium text-brand-text-secondary mb-1">Time</label>
                    <input type="time" id="task-due-time" value={dueTime} onChange={(e) => setDueTime(e.target.value)} disabled={!dueDate} className="w-full bg-white/5 border border-white/10 rounded-md p-2 focus:ring-2 focus:ring-brand-accent focus:outline-none disabled:opacity-50"/>
                </div>
            </div>
            <div className="flex items-center">
                <input
                    id="reminder"
                    type="checkbox"
                    checked={reminderSet}
                    onChange={(e) => setReminderSet(e.target.checked)}
                    disabled={!dueDate || !dueTime}
                    className="h-4 w-4 rounded border-gray-300 text-brand-accent focus:ring-brand-accent disabled:opacity-50"
                />
                <label htmlFor="reminder" className="ml-2 block text-sm text-brand-text-secondary">Set Reminder</label>
            </div>
          </div>
          <div className="mt-6">
            <button type="submit" disabled={isSubmitting} className="w-full bg-brand-accent text-black font-bold py-3 rounded-lg hover:bg-yellow-300 transition-colors disabled:bg-white/10">
              {isSubmitting ? 'Saving...' : (editingTask ? 'Save Changes' : 'Add Task')}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ToDoList;