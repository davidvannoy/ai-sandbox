with open('/Users/bo/.gemini/antigravity/brain/22f51ceb-dc16-4984-af47-6585e8b4433d/task.md', 'r') as f:
    c = f.read()
c = c.replace('- `[/]` AI Coach UI Redesign', '- `[x]` AI Coach UI Redesign')
c = c.replace('- `[ ]` Remove boxy container backgrounds', '- `[x]` Remove boxy container backgrounds')
c = c.replace('- `[ ]` Convert "Evening Recap"', '- `[x]` Convert "Evening Recap"')
c = c.replace('- `[ ]` Update AI message bubbles', '- `[x]` Update AI message bubbles')
c = c.replace('- `[ ]` Update User message bubbles', '- `[x]` Update User message bubbles')
c = c.replace('- `[ ]` Change input field', '- `[x]` Change input field')
c = c.replace('- `[ ]` Remove purple/indigo color accents', '- `[x]` Remove purple/indigo color accents')
c = c.replace('- `[ ]` Deploy changes to Netlify and verify', '- `[x]` Deploy changes to Netlify and verify')
with open('/Users/bo/.gemini/antigravity/brain/22f51ceb-dc16-4984-af47-6585e8b4433d/task.md', 'w') as f:
    f.write(c)
