import re

def fix_classes(classes_str):
    classes = classes_str.split()
    new_classes = list(classes)
    
    # helper to check if a prefix exists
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

with open('src/App.tsx', 'r') as f:
    content = f.read()

def replacer(match):
    # match.group(0) is the full match like className="foo bar"
    # match.group(1) is the quote type (" or `)
    # match.group(2) is the class string
    prefix = match.group(0)[:match.start(2) - match.start(0)]
    suffix = match.group(0)[match.end(2) - match.start(0):]
    fixed = fix_classes(match.group(2))
    return prefix + fixed + suffix

new_content = re.sub(r'className=(["`])([^"`]+)\1', replacer, content)

# Some className are using template literals with logic, e.g. className={`w-full ${isActive ? 'bg-white' : 'bg-transparent'}`}
# The regex r'className=(["`])([^"`]+)\1' handles simple cases without nested expressions well.
# For nested expressions, it might not catch them all. Let's do a second pass for `...` with ${} inside
# Actually, it's safer to just run this and check.

with open('src/App.tsx', 'w') as f:
    f.write(new_content)
    
