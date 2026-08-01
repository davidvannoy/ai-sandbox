import os
import re

def audit_file(filepath):
    with open(filepath, 'r') as f:
        lines = f.readlines()
        
    for i, line in enumerate(lines):
        matches = re.finditer(r'className=(?:\"([^\"]+)\"|\{`([^`]+)`\})', line)
        for match in matches:
            classes = match.group(1) or match.group(2)
            issues = []
            if 'bg-white' in classes and 'dark:bg' not in classes:
                issues.append('bg-white missing dark:bg')
            if 'bg-slate-50' in classes and 'dark:bg' not in classes:
                if 'hover:bg-slate-50' not in classes or classes.count('bg-slate-50') > 1:
                    issues.append('bg-slate-50 missing dark:bg')
            for text_shade in ['700', '800', '900']:
                if f'text-slate-{text_shade}' in classes and 'dark:text' not in classes:
                    issues.append(f'text-slate-{text_shade} missing dark:text')
            if 'border-slate-200' in classes and 'dark:border' not in classes:
                issues.append('border-slate-200 missing dark:border')
                
            if issues:
                print(f"{filepath} Line {i+1}: {issues} -> {classes.strip()}")

for root, _, files in os.walk('src'):
    for file in files:
        if file.endswith('.tsx'):
            audit_file(os.path.join(root, file))
