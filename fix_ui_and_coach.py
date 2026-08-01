import re

# Fix App.tsx
with open('src/App.tsx', 'r') as f:
    app_content = f.read()

# Fix Food Category Filters
app_content = app_content.replace(
    "'bg-slate-50 border-slate-200 text-slate-655 hover:bg-slate-100'",
    "'bg-slate-50 border-slate-200 text-slate-655 hover:bg-slate-100 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700'"
)

# Fix Add Preset Button
app_content = app_content.replace(
    "className=\"text-xs bg-cyan-50 hover:bg-cyan-100 border border-cyan-200 text-cyan-600 rounded px-2.5 py-1 font-black uppercase tracking-wider transition-all\"",
    "className=\"text-xs bg-cyan-50 hover:bg-cyan-100 border border-cyan-200 text-cyan-600 rounded px-2.5 py-1 font-black uppercase tracking-wider transition-all dark:bg-cyan-500/10 dark:text-cyan-400 dark:border-cyan-500/20 dark:hover:bg-cyan-500/20\""
)

# Add liftingMaxes state
if "const [liftingMaxes, setLiftingMaxes]" not in app_content:
    lifting_logs_state = """  const [liftingLogs, setLiftingLogs] = useState<Record<string, { warmUp: boolean, workout: boolean, shake: boolean }>>(() => {
    const saved = localStorage.getItem('macrotrack_lifting_logs');
    return saved ? JSON.parse(saved) : {};
  });"""
    lifting_maxes_state = """  const [liftingLogs, setLiftingLogs] = useState<Record<string, { warmUp: boolean, workout: boolean, shake: boolean }>>(() => {
    const saved = localStorage.getItem('macrotrack_lifting_logs');
    return saved ? JSON.parse(saved) : {};
  });
  
  const [liftingMaxes, setLiftingMaxes] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('macrotrack_lifting_maxes');
    return saved ? JSON.parse(saved) : {};
  });"""
    app_content = app_content.replace(lifting_logs_state, lifting_maxes_state)
    
    # Save liftingMaxes to localStorage
    lifting_logs_effect = """  useEffect(() => {
    localStorage.setItem('macrotrack_lifting_logs', JSON.stringify(liftingLogs));
  }, [liftingLogs]);"""
    lifting_maxes_effect = """  useEffect(() => {
    localStorage.setItem('macrotrack_lifting_logs', JSON.stringify(liftingLogs));
  }, [liftingLogs]);
  
  useEffect(() => {
    localStorage.setItem('macrotrack_lifting_maxes', JSON.stringify(liftingMaxes));
  }, [liftingMaxes]);"""
    app_content = app_content.replace(lifting_logs_effect, lifting_maxes_effect)

# Pass liftingMaxes to CoachTab
if "liftingMaxes" not in app_content.split("<CoachTab")[1].split("/>")[0]:
    app_content = app_content.replace(
        "<CoachTab appState={{ meals, targets, todayCalories, todayProtein, todayCarbs, todayFat, isWorkoutDay, workoutCompleted: (liftingLogs[selectedDate] || { workout: false }).workout, fitnessGoal: onboardGoal }} mutations={{ logMeal, updateTargets, deleteLastEntry }} />",
        "<CoachTab appState={{ meals, targets, todayCalories, todayProtein, todayCarbs, todayFat, isWorkoutDay, workoutCompleted: (liftingLogs[selectedDate] || { workout: false }).workout, fitnessGoal: onboardGoal, liftingMaxes }} mutations={{ logMeal, updateTargets, deleteLastEntry, updateLiftingMax: (exercise: string, max: number) => setLiftingMaxes(prev => ({ ...prev, [exercise]: max })) }} />"
    )

with open('src/App.tsx', 'w') as f:
    f.write(app_content)

# Fix CoachTab.tsx
with open('src/components/CoachTab.tsx', 'r') as f:
    coach_content = f.read()

if "updateLiftingMax" not in coach_content:
    coach_content = coach_content.replace(
        "deleteLastEntry: () => void;",
        "deleteLastEntry: () => void;\n    updateLiftingMax: (exercise: string, max: number) => void;"
    )
    
    coach_content = coach_content.replace(
        "LIVE APP STATE:",
        "LIVE APP STATE:\n- Lifting Maxes (PRs): ${JSON.stringify(appState.liftingMaxes)}"
    )
    
    tools_replacement = """        {
          name: "delete_last_entry",
          description: "Delete the most recently logged meal.",
          parameters: { type: "OBJECT", properties: {} }
        },
        {
          name: "update_lifting_max",
          description: "Record a new 1-rep max or personal record (PR) for a specific lifting exercise.",
          parameters: {
            type: "OBJECT",
            properties: {
              exercise: { type: "STRING", description: "Name of the exercise (e.g. Bench Press, Squat, Deadlift)" },
              maxWeight: { type: "INTEGER", description: "The max weight lifted in lbs" }
            },
            required: ["exercise", "maxWeight"]
          }
        }"""
    
    coach_content = coach_content.replace(
        """        {
          name: "delete_last_entry",
          description: "Delete the most recently logged meal.",
          parameters: { type: "OBJECT", properties: {} }
        }""",
        tools_replacement
    )
    
    execute_tools_replacement = """      } else if (call.name === 'delete_last_entry') {
        mutations.deleteLastEntry();
        actionCards.push({ type: 'delete_last_entry', details: {} });
      } else if (call.name === 'update_lifting_max') {
        const args = call.args;
        mutations.updateLiftingMax(args.exercise, args.maxWeight);
        actionCards.push({ type: 'update_lifting_max', details: args });
      }"""
      
    coach_content = coach_content.replace(
        """      } else if (call.name === 'delete_last_entry') {
        mutations.deleteLastEntry();
        actionCards.push({ type: 'delete_last_entry', details: {} });
      }""",
        execute_tools_replacement
    )

    action_card_ui_replacement = """                      {msg.actionCard.type === 'delete_last_entry' && (
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          Last entry reverted.
                        </div>
                      )}
                      {msg.actionCard.type === 'update_lifting_max' && (
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          Recorded new PR: <span className="font-bold text-slate-800 dark:text-white">{msg.actionCard.details.exercise} - {msg.actionCard.details.maxWeight} lbs</span>
                        </div>
                      )}"""
                      
    coach_content = coach_content.replace(
        """                      {msg.actionCard.type === 'delete_last_entry' && (
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          Last entry reverted.
                        </div>
                      )}""",
        action_card_ui_replacement
    )

with open('src/components/CoachTab.tsx', 'w') as f:
    f.write(coach_content)
