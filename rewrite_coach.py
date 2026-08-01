import re

with open('src/components/CoachTab.tsx', 'r') as f:
    content = f.read()

# I will write a completely fresh UI for the return statement, keeping the logic intact.
# The return statement starts at 'return (' and goes to the end.

new_return = """  return (
    <div className="flex flex-col h-[calc(100vh-160px)] relative overflow-hidden bg-transparent">
      {/* Header Controls (Minimal) */}
      <div className="flex justify-between items-center px-4 py-3 z-10">
        <button 
          onClick={triggerNightlyDebrief}
          disabled={isLoading}
          className="text-xs font-bold bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-full transition-colors border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 shadow-sm"
        >
          <Zap className="w-3.5 h-3.5 text-cyan-500" />
          Generate Debrief
        </button>
        <button 
          onClick={() => setShowConfig(!showConfig)}
          className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-6">
        {messages.map((msg, i) => (
          <div key={i} className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'user' ? (
              <div className="max-w-[85%] rounded-3xl rounded-br-sm px-5 py-3 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-sm border border-slate-200/50 dark:border-slate-700/50">
                <p className="text-sm leading-relaxed">{msg.text}</p>
              </div>
            ) : (
              <div className="flex items-start gap-4 max-w-[95%]">
                <div className="w-8 h-8 rounded-full bg-cyan-50 dark:bg-cyan-500/10 flex items-center justify-center shrink-0 border border-cyan-100 dark:border-cyan-500/20 mt-0.5">
                  <Bot className="w-4.5 h-4.5 text-cyan-600 dark:text-cyan-400" />
                </div>
                <div className="flex flex-col gap-2 pt-1.5">
                  <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap">{msg.text}</p>
                  
                  {/* Action Card Render */}
                  {msg.actionCard && (
                    <div className="mt-2 p-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl flex flex-col gap-1 inline-block">
                      <div className="flex items-center gap-1.5 text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest mb-1">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        System Mutated
                      </div>
                      {msg.actionCard.type === 'log_meal' && (
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          Logged <span className="font-bold text-slate-800 dark:text-white">"{msg.actionCard.details.title}"</span> ({msg.actionCard.details.calories} kcal, {msg.actionCard.details.protein}g P)
                        </div>
                      )}
                      {msg.actionCard.type === 'update_targets' && (
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          Targets updated.
                        </div>
                      )}
                      {msg.actionCard.type === 'delete_last_entry' && (
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          Last entry reverted.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start w-full">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-cyan-50 dark:bg-cyan-500/10 flex items-center justify-center shrink-0 border border-cyan-100 dark:border-cyan-500/20">
                <Bot className="w-4.5 h-4.5 text-cyan-600 dark:text-cyan-400" />
              </div>
              <div className="pt-3 flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-bounce"></div>
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-bounce" style={{ animationDelay: '0.15s' }}></div>
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-bounce" style={{ animationDelay: '0.3s' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="px-4 pb-4 pt-2">
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSendMessage(input); }}
          className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full p-1.5 shadow-sm focus-within:ring-2 focus-within:ring-cyan-500/20 focus-within:border-cyan-500 transition-all"
        >
          <button
            type="button"
            onClick={() => setShowVoiceHUD(true)}
            className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-400 hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors shrink-0"
          >
            <Mic className="w-5 h-5" />
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Message AI Coach..."
            className="flex-1 bg-transparent border-none px-2 py-2 text-sm text-slate-800 dark:text-white focus:outline-none focus:ring-0 placeholder-slate-400"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="p-2.5 bg-cyan-500 hover:bg-cyan-600 disabled:bg-slate-100 disabled:dark:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-600 rounded-full text-white transition-colors shrink-0 flex items-center justify-center"
          >
            <Send className="w-4 h-4 ml-0.5" />
          </button>
        </form>
      </div>

      {/* Voice HUD Overlay */}
      {showVoiceHUD && (
        <VoiceHUD 
          onClose={() => setShowVoiceHUD(false)} 
          onSpeechResult={(text) => handleSendMessage(text, true)}
          isProcessing={isLoading}
        />
      )}

      {/* Config Drawer */}
      <div className={`absolute top-0 right-0 h-full w-72 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl transition-transform duration-300 z-20 flex flex-col ${showConfig ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
          <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase">Coach Config</h3>
          <button onClick={() => setShowConfig(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4 overflow-y-auto space-y-6 flex-1">
          <div className="space-y-2">
            <label className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase">Persona Preset</label>
            <select 
              value={persona}
              onChange={(e) => setPersona(e.target.value)}
              className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-sm text-slate-800 dark:text-white focus:ring-2 focus:ring-cyan-500 outline-none"
            >
              <option value="No-BS Strength Coach">No-BS Strength Coach</option>
              <option value="Science-Based Nutritionist">Science-Based Nutritionist</option>
              <option value="Chill Gym Bro">Chill Gym Bro</option>
            </select>
          </div>
          
          <div className="space-y-2">
            <label className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase">Custom Directives</label>
            <textarea 
              value={customInstructions}
              onChange={(e) => setCustomInstructions(e.target.value)}
              placeholder="e.g. Always remind me to drink water..."
              className="w-full h-24 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-sm text-slate-800 dark:text-white resize-none focus:ring-2 focus:ring-cyan-500 outline-none"
            />
          </div>
          
          <div className="space-y-4">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm font-bold text-slate-700 dark:text-slate-300">Auto-Read Responses</span>
              <input 
                type="checkbox" 
                checked={autoRead}
                onChange={(e) => setAutoRead(e.target.checked)}
                className="w-4 h-4 rounded text-cyan-500 focus:ring-cyan-500 bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600"
              />
            </label>
            
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm font-bold text-slate-700 dark:text-slate-300">Push Notifications</span>
              <input 
                type="checkbox" 
                checked={notificationsEnabled}
                onChange={(e) => setNotificationsEnabled(e.target.checked)}
                className="w-4 h-4 rounded text-cyan-500 focus:ring-cyan-500 bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};"""

idx = content.find("  return (")
if idx != -1:
    new_content = content[:idx] + new_return
    with open('src/components/CoachTab.tsx', 'w') as f:
        f.write(new_content)
    print("Successfully rewrote CoachTab.tsx")
else:
    print("Could not find return statement in CoachTab.tsx")
