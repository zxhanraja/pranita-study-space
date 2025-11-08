

import React from 'react';
import { Page } from '../types';
import { 
    DashboardIcon,
    ToDoListIcon,
    StudyPlannerIcon,
    SubjectNotesIcon,
    ResourceHubIcon,
    ExamTrackerIcon,
    PomodoroTimerIcon,
    DoubtSolverIcon, 
    CloseIcon,
} from './icons/Icon';

interface SidebarProps {
  activePage: Page;
  setActivePage: (page: Page) => void;
  isOpen: boolean;
  onClose: () => void;
}

interface NavItemProps {
  icon: React.ReactNode;
  label: Page;
  isActive: boolean;
  onClick: () => void;
}

const NavItem: React.FC<NavItemProps> = ({ icon, label, isActive, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`flex items-center w-full px-4 py-3 rounded-lg transition-colors duration-200 ${
        isActive ? 'bg-brand-accent text-black font-bold' : 'text-brand-text-secondary hover:bg-white/5 hover:text-brand-text-primary'
      }`}
    >
      {icon}
      <span className="ml-4 font-semibold whitespace-nowrap">{label}</span>
    </button>
  );
};

const Sidebar: React.FC<SidebarProps> = ({ activePage, setActivePage, isOpen, onClose }) => {
  
  const handlePageChange = (page: Page) => {
    setActivePage(page);
    onClose(); // Close sidebar on mobile after navigation
  }

  const navItemsConfig = [
    { page: Page.Dashboard, icon: <DashboardIcon className="w-6 h-6" /> },
    { isDivider: true },
    { page: Page.ToDoList, icon: <ToDoListIcon className="w-6 h-6" /> },
    { page: Page.StudyPlanner, icon: <StudyPlannerIcon className="w-6 h-6" /> },
    { page: Page.SubjectNotes, icon: <SubjectNotesIcon className="w-6 h-6" /> },
    { page: Page.ResourceHub, icon: <ResourceHubIcon className="w-6 h-6" /> },
    { page: Page.ExamTracker, icon: <ExamTrackerIcon className="w-6 h-6" /> },
    { page: Page.PranitasTimer, icon: <PomodoroTimerIcon className="w-6 h-6" /> },
    { isDivider: true },
    { page: Page.DoubtSolver, icon: <DoubtSolverIcon className="w-6 h-6" /> },
  ];
  
  return (
    <aside className={`fixed top-0 left-0 h-full w-64 bg-black/30 backdrop-blur-lg border-r border-white/10 flex flex-col z-40 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      <button
        onClick={onClose}
        className="absolute top-5 right-5 text-brand-text-secondary hover:text-brand-text-primary"
        aria-label="Close sidebar"
      >
        <CloseIcon className="w-6 h-6" />
      </button>

      <div className="h-20 flex-shrink-0"></div>
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {navItemsConfig.map((item, index) => (
            item.isDivider ? 
            <hr key={`divider-${index}`} className="border-t border-white/10 my-2" /> :
            <NavItem
                key={item.page}
                label={item.page!}
                icon={item.icon}
                isActive={activePage === item.page}
                onClick={() => handlePageChange(item.page!)}
            />
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;