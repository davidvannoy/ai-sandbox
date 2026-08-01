import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

old_span = """<span className="text-[10px] bg-white dark:bg-slate-700 dark:text-slate-200 px-2 py-0.5 rounded font-extrabold">
                          {isTaken ? 'TAKEN' : 'LOG'}
                        </span>"""
                        
new_span = """<span className={`text-[10px] bg-white dark:bg-slate-700 px-2 py-0.5 rounded font-extrabold ${isTaken ? 'text-emerald-600 dark:text-slate-200' : 'text-slate-600 dark:text-slate-200'}`}>
                          {isTaken ? 'TAKEN' : 'LOG'}
                        </span>"""

content = content.replace(old_span, new_span)

with open('src/App.tsx', 'w') as f:
    f.write(content)
