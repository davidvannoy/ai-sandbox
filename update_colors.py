import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# Match text-slate-800 or text-slate-900 that is NOT followed by dark:text-
# We can use a regex that finds class strings and modifies them.
# Actually, the simplest approach is to replace 'text-slate-800' with 'text-slate-800 dark:text-slate-100' everywhere,
# and then fix any duplicates.

content = content.replace('text-slate-800', 'text-slate-800 dark:text-slate-100')
content = content.replace('text-slate-900', 'text-slate-900 dark:text-white')

# Fix duplicates (if they already had a dark:text- rule, we remove the newly added one or the old one)
content = re.sub(r'dark:text-slate-100\s+dark:text-slate-[0-9]+', 'dark:text-slate-100', content)
content = re.sub(r'dark:text-white\s+dark:text-slate-[0-9]+', 'dark:text-white', content)
content = re.sub(r'dark:text-[a-z0-9-]+\s+dark:text-slate-100', 'dark:text-slate-100', content)
content = re.sub(r'dark:text-[a-z0-9-]+\s+dark:text-white', 'dark:text-white', content)
content = content.replace('dark:text-slate-100 dark:text-slate-100', 'dark:text-slate-100')
content = content.replace('dark:text-white dark:text-white', 'dark:text-white')
content = content.replace('dark:text-slate-100 dark:text-white', 'dark:text-white')

# Fix Dark Mode Toggle button which is currently:
# p-2.5 bg-slate-800/20 hover:bg-slate-800/40 dark:bg-slate-700
content = content.replace('bg-slate-800/20 hover:bg-slate-800/40 dark:bg-slate-700', 'bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700')
# Toggle moon icon was: text-indigo-400 -> make it standard blue/cyan
content = content.replace('text-indigo-400', 'text-cyan-600 dark:text-cyan-400')
# Toggle sun icon: text-amber-400 -> good as is

with open('src/App.tsx', 'w') as f:
    f.write(content)
