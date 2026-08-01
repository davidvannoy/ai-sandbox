import os
import re

def fix_classes(classes_str):
    classes = classes_str.split()
    new_classes = list(classes)
    
    def has_prefix(prefix):
        return any(c.startswith(prefix) for c in classes)

    # Backgrounds
    if 'bg-white' in classes and not has_prefix('dark:bg'):
        new_classes.append('dark:bg-black')
    if 'bg-slate-50' in classes and not has_prefix('dark:bg'):
        new_classes.append('dark:bg-slate-800')
    if 'bg-slate-55' in classes and not has_prefix('dark:bg'):
        new_classes.append('dark:bg-slate-800')
        
    # Text
    if 'text-slate-700' in classes and not has_prefix('dark:text'):
        new_classes.append('dark:text-slate-300')
    if 'text-slate-800' in classes and not has_prefix('dark:text'):
        new_classes.append('dark:text-slate-200')
    if 'text-slate-900' in classes and not has_prefix('dark:text'):
        new_classes.append('dark:text-slate-100')
    
    # Borders
    if ('border-slate-200' in classes or 'border-slate-200/80' in classes or 'border-slate-200/60' in classes) and not has_prefix('dark:border'):
        new_classes.append('dark:border-slate-800')
        
    return " ".join(new_classes)

def process_file(filepath):
    with open(filepath, 'r') as f:
        content = f.read()
        
    def replacer(match):
        prefix = match.group(0)[:match.start(2) - match.start(0)]
        suffix = match.group(0)[match.end(2) - match.start(0):]
        fixed = fix_classes(match.group(2))
        return prefix + fixed + suffix

    new_content = re.sub(r'className=(["`])([^"`]+)\1', replacer, content)
    
    # Handle the two remaining cases in App.tsx manually
    new_content = new_content.replace('bg-slate-50/50 space-y-3.5', 'bg-slate-50/50 dark:bg-slate-800/50 space-y-3.5')
    new_content = new_content.replace('border border-slate-200/85', 'border border-slate-200/85 dark:border-slate-800')

    with open(filepath, 'w') as f:
        f.write(new_content)

for root, _, files in os.walk('src'):
    for file in files:
        if file.endswith('.tsx'):
            process_file(os.path.join(root, file))

