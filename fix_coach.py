import re

with open('src/components/CoachTab.tsx', 'r') as f:
    content = f.read()

old_select = """<label className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase">Persona Preset</label>
            <select 
              value={persona}
              onChange={(e) => setPersona(e.target.value)}
              className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-sm text-slate-800 dark:text-white focus:ring-2 focus:ring-cyan-500 outline-none"
            >
              <option value="No-BS Strength Coach">No-BS Strength Coach</option>
              <option value="Science-Based Nutritionist">Science-Based Nutritionist</option>
              <option value="Chill Gym Bro">Chill Gym Bro</option>
            </select>"""

new_input = """<label className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase">Coach Persona / Name</label>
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

content = content.replace(old_select, new_input)

old_instruction = """const systemInstruction = `You are a ${persona}. ${customInstructions}
    
You are an autonomous AI coach integrated into the Cyber Bulk Tracker app.
You have real-time access to the user's data and can execute tool functions to mutate the app state.

LIVE APP STATE:"""

new_instruction = """const systemInstruction = `You are playing the role of: ${persona}. ${customInstructions}
    
You are integrated into the Cyber Bulk Tracker app.
You have real-time access to the user's data and can execute tool functions to mutate the app state if the user asks you to log meals, update targets, etc.
If the user asks general questions or wants to chat normally, converse with them like a helpful AI assistant while remaining in your persona.

LIVE APP STATE:"""

content = content.replace(old_instruction, new_instruction)

with open('src/components/CoachTab.tsx', 'w') as f:
    f.write(content)
