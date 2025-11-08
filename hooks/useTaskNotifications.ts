

import { Task } from '../types';
import { useToast } from '../contexts/ToastContext';

// Store timers in a simple map outside the hook to persist across re-renders and browser sessions.
const notificationTimers = new Map<string, number>();

export const useTaskNotifications = () => {
    const { addToast } = useToast();

    const scheduleNotification = async (task: Task) => {
        // Check if Notifications are supported in the browser
        if (!('Notification' in window)) {
            addToast('This browser does not support desktop notifications.', 'info');
            return false;
        }

        if (!task.dueDate || !task.dueTime) {
            addToast('A due date and time are required to set a reminder.', 'info');
            return false;
        }
        
        if (Notification.permission === 'denied') {
            addToast('Notification permission is denied. Please enable it in browser settings.', 'error');
            return false;
        }

        if (Notification.permission === 'default') {
            const permission = await Notification.requestPermission();
            if (permission !== 'granted') {
                addToast('Notification permission was not granted.', 'info');
                return false;
            }
        }
        
        // Cancel any existing notification for this task to prevent duplicates
        cancelNotification(task.id, true);

        const reminderDateTime = new Date(`${task.dueDate}T${task.dueTime}`).getTime();
        const now = Date.now();
        const delay = reminderDateTime - now;

        if (delay <= 0) {
            addToast('Cannot set a reminder for a past date/time.', 'info');
            return false;
        }

        const timerId = window.setTimeout(() => {
            new Notification("Pranita's Study Space: Task Reminder", {
                body: task.text,
                // You can add an icon here, e.g., '/favicon.ico'
            });
            notificationTimers.delete(task.id);
        }, delay);
        
        notificationTimers.set(task.id, timerId);
        addToast(`Reminder set for "${task.text}"`, 'success');
        return true;
    };

    const cancelNotification = (taskId: string, silently = false) => {
        if (notificationTimers.has(taskId)) {
            clearTimeout(notificationTimers.get(taskId));
            notificationTimers.delete(taskId);
            if (!silently) {
                addToast('Reminder cancelled.', 'info');
            }
        }
    };

    return { scheduleNotification, cancelNotification };
};