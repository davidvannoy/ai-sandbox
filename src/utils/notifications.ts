export const requestNotificationPermission = async (): Promise<boolean> => {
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
      icon: '/logo.png',
      badge: '/logo.png',
      vibrate: [200, 100, 200],
      ...options
    };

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

    const notification = new Notification(title, defaultOptions);
    setTimeout(() => notification.close(), 6000);
  }
};

const REMINDER_MESSAGES = [
  { title: "MacroTrack Reminder 💧", body: "Time to log your hydration! Stay on top of your water goal." },
  { title: "MacroTrack Reminder ⚡", body: "Don't forget to log your recent meal or snack." },
  { title: "MacroTrack Reminder 💪", body: "Hit your daily protein target to maximize your physique results!" },
  { title: "MacroTrack AI Coach 🎯", body: "Check in on your calorie HUD. Staying consistent is key!" }
];

export const sendReminderNotification = async (customMessage?: { title: string; body: string }) => {
  if (!('Notification' in window)) return;
  
  if (Notification.permission !== 'granted') {
    const granted = await requestNotificationPermission();
    if (!granted) return;
  }

  const msg = customMessage || REMINDER_MESSAGES[Math.floor(Math.random() * REMINDER_MESSAGES.length)];
  
  await sendCoachNotification(msg.title, {
    body: msg.body,
    tag: 'macrotrack-reminder-' + Date.now(),
    renotify: true
  });
};

export const triggerHourlyNotificationCheck = () => {
  const lastNotif = localStorage.getItem('macrotrack_last_hourly_notif');
  const now = Date.now();
  const fiftyMinutes = 3000000;
  
  if (!lastNotif || now - parseInt(lastNotif, 10) >= fiftyMinutes) {
    const currentHour = new Date().getHours(); // 0-23
    if (currentHour >= 8 && currentHour <= 20) {
      sendReminderNotification();
      localStorage.setItem('macrotrack_last_hourly_notif', now.toString());
    }
  }
};

export const startHourlyNotifications = () => {
  requestNotificationPermission().then(granted => {
    if (!granted) return;

    // Send immediate confirmation push notification as soon as notifications are working/enabled
    const initialSent = localStorage.getItem('macrotrack_initial_notif_sent');
    if (!initialSent) {
      sendReminderNotification({
        title: "MacroTrack Notifications Active! 🔥",
        body: "Hourly notifications are officially setup! You will receive hourly reminders from 8:00 AM to 8:00 PM."
      });
      localStorage.setItem('macrotrack_initial_notif_sent', 'true');
    }

    // Run an immediate check on startup / wake
    triggerHourlyNotificationCheck();

    // Check interval every 60 seconds to accurately capture the top of each hour
    if (!(window as any).__macrotrack_hourly_interval) {
      (window as any).__macrotrack_hourly_interval = setInterval(() => {
        triggerHourlyNotificationCheck();
      }, 60000);
    }
  });
};
