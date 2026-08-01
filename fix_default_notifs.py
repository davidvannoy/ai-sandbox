import re

with open('src/components/CoachTab.tsx', 'r') as f:
    content = f.read()

# Replace the specific useState line
old_line = "const [notificationsEnabled, setNotificationsEnabled] = useState(() => localStorage.getItem('coach_notifications') === 'true');"
new_line = "const [notificationsEnabled, setNotificationsEnabled] = useState(() => { const saved = localStorage.getItem('coach_notifications'); return saved !== null ? saved === 'true' : true; });"

if old_line in content:
    content = content.replace(old_line, new_line)
    with open('src/components/CoachTab.tsx', 'w') as f:
        f.write(content)
    print("Fixed notificationsEnabled default.")
else:
    print("Could not find the target line.")
