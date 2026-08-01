const fs = require('fs');
async function test() {
  const apiKey = process.env.GEMINI_API_KEY;
  const history = [
    { role: 'user', parts: [{ text: 'hey coach, how do you make a chocolate cake?' }] }
  ];
  
  const systemInstruction = `You are playing the role of: Helpful AI Assistant (Standard Gemini). 
    If the user asks general questions or wants to chat normally, converse with them like a helpful AI assistant while remaining in your persona.`;
    
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: history,
      systemInstruction: { parts: [{ text: systemInstruction }] },
      tools: []
    })
  });
  
  const data = await response.json();
  console.log(JSON.stringify(data, null, 2));
}
test();
