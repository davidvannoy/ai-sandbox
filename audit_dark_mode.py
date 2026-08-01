import re

def audit_file(filepath):
    with open(filepath, 'r') as f:
        lines = f.readlines()
        
    print(f"--- Auditing {filepath} ---")
    for i, line in enumerate(lines):
        # Find className attributes
        matches = re.finditer(r'className=(?:\"([^\"]+)\"|\{`([^`]+)`\})', line)
        for match in matches:
            classes = match.group(1) or match.group(2)
            
            issues = []
            
            # Check bg-white
            if 'bg-white' in classes and 'dark:bg' not in classes:
                issues.append('bg-white missing dark:bg')
                
            # Check bg-slate-50
            if 'bg-slate-50' in classes and 'dark:bg' not in classes:
                if 'hover:bg-slate-50' not in classes or classes.count('bg-slate-50') > 1: # rough heuristic
                    issues.append('bg-slate-50 missing dark:bg')
                    
            # Check dark text on light backgrounds
            for text_shade in ['700', '800', '900']:
                if f'text-slate-{text_shade}' in classes and 'dark:text' not in classes:
                    issues.append(f'text-slate-{text_shade} missing dark:text')
                    
            # Check light borders
            if 'border-slate-200' in classes and 'dark:border' not in classes:
                issues.append('border-slate-200 missing dark:border')
                
            if issues:
                print(f"Line {i+1}: {issues} -> {classes.strip()}")

audit_file('src/App.tsx')
