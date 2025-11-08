import React, { useEffect, useState, useCallback } from 'react';
import { ToastMessage } from '../types';
import { CloseIcon } from './icons/Icon';

interface ToastProps {
  toast: ToastMessage;
  onDismiss: (id: number) => void;
}

const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  const [isFadingOut, setIsFadingOut] = useState(false);

  const handleDismiss = useCallback(() => {
    setIsFadingOut(true);
    setTimeout(() => onDismiss(toast.id), 500); // Wait for animation
  }, [onDismiss, toast.id]);

  useEffect(() => {
    const timer = setTimeout(() => {
      handleDismiss();
    }, 5000);

    return () => clearTimeout(timer);
  }, [handleDismiss]);

  const typeClasses = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    info: 'bg-blue-500',
  };

  return (
    <div
      className={`relative rounded-lg shadow-lg text-white p-4 pr-10 mb-4 w-80 animate-toast-in ${isFadingOut ? 'animate-toast-out' : ''} ${typeClasses[toast.type]}`}
    >
      {toast.message}
      <button onClick={handleDismiss} className="absolute top-1/2 right-3 -translate-y-1/2 text-white opacity-70 hover:opacity-100">
        <CloseIcon className="w-5 h-5" />
      </button>
    </div>
  );
};

export default Toast;