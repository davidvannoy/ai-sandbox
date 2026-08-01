import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# Hydration specific fixes
content = content.replace('bg-slate-100/50 p-3 rounded-xl border border-slate-200', 'bg-slate-100/50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200 dark:border-slate-700')
content = content.replace('text-slate-600 font-medium mt-0.5', 'text-slate-600 dark:text-slate-400 font-medium mt-0.5')
content = content.replace('bg-slate-150 h-2 rounded-full overflow-hidden', 'bg-slate-150 dark:bg-slate-800 h-2 rounded-full overflow-hidden')

# Shaker buttons
content = content.replace('bg-slate-50 border border-slate-200 hover:bg-slate-100', 'bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800')

# No Trend Data fixes
content = content.replace('bg-slate-50/50 p-4 text-center', 'bg-slate-50/50 dark:bg-slate-800/50 p-4 text-center dark:border-slate-700')
content = content.replace('text-slate-500 max-w-xs mt-1', 'text-slate-500 dark:text-slate-400 max-w-xs mt-1')

# Physique timeline fixes
content = content.replace('border-slate-100 pb-2', 'border-slate-100 dark:border-slate-800 pb-2')
content = content.replace('text-slate-700 flex items-center', 'text-slate-700 dark:text-slate-200 flex items-center')
content = content.replace('bg-slate-150 text-slate-655', 'bg-slate-150 dark:bg-slate-800 text-slate-600 dark:text-slate-300')
content = content.replace('border-slate-300 hover:border-cyan-500/40 rounded-xl bg-slate-50', 'border-slate-300 dark:border-slate-700 hover:border-cyan-500/40 rounded-xl bg-slate-50 dark:bg-slate-800/50')

# Tab bar fixes
content = content.replace('border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300', 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600')
content = content.replace("? 'border-indigo-500 text-cyan-600 dark:text-cyan-400'", "? 'border-cyan-500 text-cyan-600 dark:text-cyan-400'")
content = content.replace("? 'border-cyan-500 text-cyan-600'", "? 'border-cyan-500 text-cyan-600 dark:text-cyan-400'")

# Catch any remaining bad text-slate classes in headers
content = content.replace('text-slate-500 font-extrabold', 'text-slate-500 dark:text-slate-400 font-extrabold')
content = content.replace('text-slate-700 uppercase', 'text-slate-700 dark:text-slate-300 uppercase')
content = content.replace('text-slate-700 font-bold', 'text-slate-700 dark:text-slate-300 font-bold')

with open('src/App.tsx', 'w') as f:
    f.write(content)
