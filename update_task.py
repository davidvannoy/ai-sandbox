with open('/Users/bo/.gemini/antigravity/brain/22f51ceb-dc16-4984-af47-6585e8b4433d/task.md', 'r') as f:
    c = f.read()
c = c.replace('- `[ ]` Global Dark Mode Fixes', '- `[x]` Global Dark Mode Fixes')
c = c.replace('- `[ ]` Update Dark Mode toggle button', '- `[x]` Update Dark Mode toggle button')
c = c.replace('- `[ ]` Add `dark:text-white`', '- `[x]` Add `dark:text-white`')
c = c.replace('- `[ ]` AI Coach UI Redesign', '- `[/]` AI Coach UI Redesign')
with open('/Users/bo/.gemini/antigravity/brain/22f51ceb-dc16-4984-af47-6585e8b4433d/task.md', 'w') as f:
    f.write(c)
