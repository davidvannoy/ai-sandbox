with open('src/utils/notifications.ts', 'r') as f:
    content = f.read()

new_content = """export const requestNotificationPermission = async (): Promise<boolean> => {
  if (!('Notification' in window)) {
    console.warn('This browser does not support desktop notification');
    return false;
  }
  
  if (Notification.permission === 'granted') {
    return true;
  }
  
  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }
  
  return false;
};

export const sendCoachNotification = async (title: string, options?: any) => {
  if (!('Notification' in window)) return;
  
  if (Notification.permission === 'granted') {
    const defaultOptions = {
      icon: '/vite.svg',
      badge: '/vite.svg',
      vibrate: [200, 100, 200],
      ...options
    };

    // Try to use Service Worker for background push
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.ready;
        if (registration) {
          await registration.showNotification(title, defaultOptions);
          return;
        }
      } catch (e) {
        console.warn('Service worker notification failed, falling back to window Notification', e);
      }
    }

    // Fallback to window Notification if no Service Worker is available
    const notification = new Notification(title, defaultOptions);
    setTimeout(() => notification.close(), 5000);
  }
};
"""

with open('src/utils/notifications.ts', 'w') as f:
    f.write(new_content)
