with open('/Users/bo/.gemini/antigravity/brain/22f51ceb-dc16-4984-af47-6585e8b4433d/task.md', 'r') as f:
    c = f.read()
c = c.replace('- `[ ]`', '- `[x]`')
with open('/Users/bo/.gemini/antigravity/brain/22f51ceb-dc16-4984-af47-6585e8b4433d/task.md', 'w') as f:
    f.write(c)
