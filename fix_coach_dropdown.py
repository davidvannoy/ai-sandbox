import re

with open('src/components/CoachTab.tsx', 'r') as f:
    content = f.read()

# I need to add state for `preset` and `customName`?
# Currently we just have:
# const [persona, setPersona] = useState(() => localStorage.getItem('coach_persona') || 'No-BS Strength Coach');

# Let's replace the whole Coach Config UI section for persona.
# Wait, it's easier to use multi_replace_file_content or a robust python script.
# I'll just change the UI to be a select + conditional input.

old_ui = """<label className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase">Coach Persona / Name</label>
            <input 
              type="text"
              list="persona-presets"
              value={persona}
              onChange={(e) => setPersona(e.target.value)}
              placeholder="e.g. Helpful AI Assistant..."
              className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-sm text-slate-800 dark:text-white focus:ring-2 focus:ring-cyan-500 outline-none"
            />
            <datalist id="persona-presets">
              <option value="No-BS Strength Coach" />
              <option value="Science-Based Nutritionist" />
              <option value="Chill Gym Bro" />
              <option value="Helpful AI Assistant (Standard Gemini)" />
            </datalist>"""

new_ui = """<label className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase">Coach Persona / Name</label>
            <select 
              value={['No-BS Strength Coach', 'Science-Based Nutritionist', 'Chill Gym Bro', 'Helpful AI Assistant'].includes(persona) ? persona : 'Custom'}
              onChange={(e) => {
                if (e.target.value !== 'Custom') {
                  setPersona(e.target.value);
                } else {
                  setPersona('Custom AI');
                }
              }}
              className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-sm text-slate-800 dark:text-white focus:ring-2 focus:ring-cyan-500 outline-none"
            >
              <option value="No-BS Strength Coach">No-BS Strength Coach</option>
              <option value="Science-Based Nutritionist">Science-Based Nutritionist</option>
              <option value="Chill Gym Bro">Chill Gym Bro</option>
              <option value="Helpful AI Assistant">Helpful AI Assistant (Standard Gemini)</option>
              <option value="Custom">Custom...</option>
            </select>
            
            {!['No-BS Strength Coach', 'Science-Based Nutritionist', 'Chill Gym Bro', 'Helpful AI Assistant'].includes(persona) && (
              <input 
                type="text"
                value={persona}
                onChange={(e) => setPersona(e.target.value)}
                placeholder="Name your AI Coach..."
                className="w-full mt-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-sm text-slate-800 dark:text-white focus:ring-2 focus:ring-cyan-500 outline-none"
              />
            )}"""

content = content.replace(old_ui, new_ui)

with open('src/components/CoachTab.tsx', 'w') as f:
    f.write(content)
