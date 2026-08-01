with open('src/App.tsx', 'r') as f:
    content = f.read()

# I need to add updateLiftingMax to the mutations object.
# The `mutations` prop is an inline object. I will find `deleteLastEntry: () => { setMeals(prev => prev.slice(0, -1)); }` and append it there.
# Let's search for deleteLastEntry in App.tsx

import re
content = re.sub(
    r'(deleteLastEntry:\s*\(\)\s*=>\s*\{\s*setMeals\(prev\s*=>\s*prev\.slice\(0,\s*-1\)\);\s*\})',
    r'\1,\n            updateLiftingMax: (exercise: string, max: number) => setLiftingMaxes(prev => ({ ...prev, [exercise]: max }))',
    content
)

content = re.sub(
    r'(fitnessGoal,\n\s*weightLogs)',
    r'\1,\n            liftingMaxes',
    content
)

with open('src/App.tsx', 'w') as f:
    f.write(content)

