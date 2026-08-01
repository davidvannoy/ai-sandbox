with open('src/App.tsx', 'r') as f:
    content = f.read()

# 1. Sleep Tracker
content = content.replace("bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100", "bg-slate-50 dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-100 dark:border-slate-700")
content = content.replace("bg-slate-50 border border-slate-200 rounded-lg p-2", "bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2")

# 2. General Headers (Meal History, Add Meal, Weekly Digest)
# They all use this exact pattern: text-base font-black tracking-wider text-slate-700 border-b
content = content.replace("text-slate-700 border-b", "text-slate-700 dark:text-slate-100 border-b")

# 3. Weekly Digest Text
content = content.replace("text-slate-700 space-y-3", "text-slate-700 dark:text-slate-300 space-y-3")

with open('src/App.tsx', 'w') as f:
    f.write(content)
