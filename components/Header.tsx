import React, { useState, useEffect } from 'react';
import { MenuIcon, HeartLogo, SearchIcon, UploadIcon } from './icons/Icon';
import { GamificationStats } from '../types';
import Modal from './Modal';

interface HeaderProps {
  onToggleSidebar: () => void;
  gamificationStats: GamificationStats | null;
  onProfilePicChange: (file: File) => void;
  onNameChange: (name: string) => void;
}

const Header: React.FC<HeaderProps> = ({ onToggleSidebar, gamificationStats, onProfilePicChange, onNameChange }) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [editableName, setEditableName] = useState('');

  useEffect(() => {
    if (gamificationStats?.name) {
        setEditableName(gamificationStats.name);
    }
  }, [gamificationStats?.name]);


  const handleProfileClick = () => {
    setEditableName(gamificationStats?.name || '');
    setIsProfileModalOpen(true);
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      if (event.target.files && event.target.files[0]) {
          onProfilePicChange(event.target.files[0]);
      }
  };

  const handleSave = () => {
      if (editableName.trim() !== gamificationStats?.name) {
          onNameChange(editableName.trim());
      }
      setIsProfileModalOpen(false);
  }

  const name = gamificationStats?.name || 'Pranita';
  const initials = name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  const profilePicUrl = gamificationStats?.avatar_url || `https://ui-avatars.com/api/?name=${initials}&background=facc15&color=18181b&bold=true`;

  return (
    <>
      <header className="fixed top-0 left-0 right-0 h-20 px-4 md:px-6 z-30 bg-black/30 backdrop-blur-lg border-b border-white/10">
        <div className="flex items-center justify-between w-full h-full">
          {/* Left Side: Menu Toggle and Title */}
          <div className="flex items-center gap-4">
            <button onClick={onToggleSidebar} className="text-brand-text-primary" aria-label="Open sidebar">
              <MenuIcon className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-2">
              <HeartLogo className="w-7 h-7 text-brand-accent" />
              <h1 className="text-lg sm:text-xl font-bold text-brand-text-primary hidden md:block">{name}'s Study Space</h1>
              <h1 className="text-lg sm:text-xl font-bold text-brand-text-primary md:hidden">Study Space</h1>
            </div>
          </div>

          {/* Center: Search Bar (Desktop) */}
          <div className="flex-1 justify-center px-8 hidden md:flex">
              <div className="relative w-full max-w-lg">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <SearchIcon className="w-5 h-5 text-brand-text-secondary" />
                  </div>
                   <input
                      type="search"
                      placeholder="Search your notes, doubts, or tasks..."
                      className="w-full bg-white/5 border border-white/10 rounded-lg py-2.5 pl-10 pr-4 focus:ring-2 focus:ring-brand-accent focus:outline-none placeholder-brand-text-secondary"
                  />
              </div>
          </div>

          {/* Right Side: Profile & Mobile Search */}
          <div className="flex items-center gap-4">
              <button onClick={() => setIsSearchModalOpen(true)} className="text-brand-text-primary md:hidden" aria-label="Open search">
                  <SearchIcon className="w-6 h-6" />
              </button>
              <button onClick={handleProfileClick} className="relative group">
                  <img
                      src={profilePicUrl}
                      alt="Profile"
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-white/20 group-hover:ring-brand-accent transition-all"
                  />
                  {
                    !gamificationStats?.avatar_url && (
                        <div className="w-10 h-10 rounded-full bg-brand-accent flex items-center justify-center font-bold text-black ring-2 ring-white/20 group-hover:ring-brand-accent transition-all">
                            {initials}
                        </div>
                    )
                  }
              </button>
              <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
          </div>
        </div>
      </header>

      {/* Profile Modal */}
      <Modal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        title="Your Profile"
        size="md"
      >
        <div className="flex flex-col items-center p-4 space-y-6">
            <img
                src={profilePicUrl}
                alt="Profile"
                className="w-32 h-32 rounded-full object-cover ring-4 ring-white/10"
            />
            {
                !gamificationStats?.avatar_url && (
                    <div className="w-32 h-32 rounded-full bg-brand-accent flex items-center justify-center font-bold text-5xl text-black ring-4 ring-white/10">
                        {initials}
                    </div>
                )
            }

            <div className="w-full">
              <label htmlFor="profile-name" className="block text-sm font-medium text-brand-text-secondary mb-2">Your Name</label>
              <input 
                  id="profile-name"
                  type="text"
                  value={editableName}
                  onChange={(e) => setEditableName(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg p-3 focus:ring-2 focus:ring-brand-accent focus:outline-none"
              />
            </div>

            <button
                onClick={handleUploadClick}
                className="w-full bg-white/10 text-brand-text-primary font-bold py-2.5 px-6 rounded-lg flex items-center justify-center gap-2 hover:bg-white/20 transition-colors"
            >
                <UploadIcon className="w-5 h-5" />
                Change Picture
            </button>
            <button
                onClick={handleSave}
                className="w-full bg-brand-accent text-black font-bold py-2.5 px-8 rounded-lg hover:bg-yellow-300 transition-colors"
            >
                Save
            </button>
        </div>
      </Modal>

      {/* Search Modal */}
      <Modal
          isOpen={isSearchModalOpen}
          onClose={() => setIsSearchModalOpen(false)}
          title="Search"
      >
          <div className="relative w-full">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <SearchIcon className="w-5 h-5 text-brand-text-secondary" />
              </div>
              <input
                  type="search"
                  placeholder="Search your notes, doubts, or tasks..."
                  className="w-full bg-white/5 border border-white/10 rounded-lg py-3 pl-10 pr-4 focus:ring-2 focus:ring-brand-accent focus:outline-none placeholder-brand-text-secondary"
                  autoFocus
              />
          </div>
      </Modal>
    </>
  );
};

export default Header;