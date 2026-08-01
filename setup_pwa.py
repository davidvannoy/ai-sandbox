import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# Add useEffect for Notification.requestPermission()
# Look for: const [isDarkMode, setIsDarkMode] = useState...
import_idx = content.find("import { useState, useEffect, useRef } from 'react';")
if import_idx == -1:
    content = content.replace("import { useState, useRef } from 'react';", "import { useState, useEffect, useRef } from 'react';")

hook_idx = content.find("const [isDarkMode, setIsDarkMode] = useState")
use_effect_code = """
  // PWA Service Worker & Notification Setup
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then(registration => {
        console.log('Service Worker is ready.');
      });
    }

    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

"""
if "Service Worker & Notification Setup" not in content:
    content = content[:hook_idx] + use_effect_code + content[hook_idx:]

with open('src/App.tsx', 'w') as f:
    f.write(content)
