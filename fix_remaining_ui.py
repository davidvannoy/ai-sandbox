import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# 1. Supplements Protocol
content = content.replace("bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-800 dark:text-slate-100", "bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-slate-100")
content = content.replace("text-slate-650 font-semibold italic", "text-slate-650 dark:text-slate-400 font-semibold italic")
content = content.replace("bg-white dark:bg-black/20 px-2 py-0.5", "bg-white dark:bg-slate-700 dark:text-slate-200 px-2 py-0.5")
content = content.replace("border border-slate-200 border-dashed rounded-xl text-slate-400 text-xs", "border border-slate-200 dark:border-slate-800 border-dashed rounded-xl text-slate-400 text-xs")

# 2. Meal History
content = content.replace("bg-slate-50/50 border-slate-200/40", "bg-slate-50/50 dark:bg-slate-800/50 border-slate-200/40 dark:border-slate-700/40")
content = content.replace("bg-slate-50/80 hover:bg-slate-50 border-slate-200/60", "bg-slate-50/80 dark:bg-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-700 border-slate-200/60 dark:border-slate-700/60")
content = content.replace("text-cyan-600 bg-cyan-50", "text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-900/30 dark:border-cyan-800")
content = content.replace("text-slate-600 italic", "text-slate-600 dark:text-slate-400 italic")

# 3. Active Recovery Protocol
content = content.replace("text-slate-505 font-extrabold flex items-center gap-1.5", "text-slate-505 dark:text-slate-400 font-extrabold flex items-center gap-1.5")
content = content.replace("text-slate-655 font-medium mt-0.5", "text-slate-655 dark:text-slate-400 font-medium mt-0.5")
content = content.replace("text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded", "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-0.5 rounded")
content = content.replace("bg-slate-50 border border-slate-200 rounded-xl space-y-2", "bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl space-y-2")
content = content.replace("text-slate-655 leading-relaxed font-semibold", "text-slate-655 dark:text-slate-300 leading-relaxed font-semibold")
content = content.replace("bg-white dark:bg-black border border-slate-200 rounded-lg text-center", "bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg text-center")

# 4. Weekly Digest
content = content.replace("bg-slate-50 p-6 rounded-xl border border-slate-200", "bg-slate-50 dark:bg-slate-800/50 p-6 rounded-xl border border-slate-200 dark:border-slate-700")
content = content.replace("text-slate-450", "text-slate-450 dark:text-slate-400")
content = content.replace("text-slate-850", "text-slate-850 dark:text-slate-100")
content = content.replace("border-t border-slate-200 pt-4", "border-t border-slate-200 dark:border-slate-700 pt-4")
content = content.replace("bg-cyan-50/25 border border-cyan-200/50 p-3 rounded-lg text-xs text-cyan-800", "bg-cyan-50/25 dark:bg-cyan-900/20 border border-cyan-200/50 dark:border-cyan-800 p-3 rounded-lg text-xs text-cyan-800 dark:text-cyan-400")

# 5. Active Streak HUD
content = content.replace("bg-orange-50/30 border border-orange-200/60", "bg-orange-50/30 dark:bg-orange-900/20 border border-orange-200/60 dark:border-orange-800/60")
content = content.replace("text-orange-700 uppercase", "text-orange-700 dark:text-orange-400 uppercase")
content = content.replace("text-orange-900 uppercase", "text-orange-900 dark:text-orange-300 uppercase")
content = content.replace("text-slate-655 font-semibold mt-1", "text-slate-655 dark:text-slate-300 font-semibold mt-1")

with open('src/App.tsx', 'w') as f:
    f.write(content)
