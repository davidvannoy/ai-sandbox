with open('src/App.tsx', 'r') as f:
    content = f.read()

content = content.replace("text-slate-100 flex items-center justify-center gap-1", "text-slate-800 dark:text-slate-100 flex items-center justify-center gap-1")
content = content.replace("border border-slate-800 rounded-xl p-5 bg-black/60", "border border-slate-200 dark:border-slate-800 rounded-xl p-5 bg-slate-50 dark:bg-black/60")
content = content.replace("gap-2.5 text-xs font-semibold text-slate-300", "gap-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300")
content = content.replace("bg-slate-800 rounded-full h-1.5 overflow-hidden", "bg-slate-200 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden")

with open('src/App.tsx', 'w') as f:
    f.write(content)
