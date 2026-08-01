const fs = require("fs");

// 1. Fix CoachTab.tsx (Strip asterisks & update system instruction)
let coachPath = "src/components/CoachTab.tsx";
if (fs.existsSync(coachPath)) {
  let coach = fs.readFileSync(coachPath, "utf8");
  coach = coach.replace(/(\.text)/g, '$1?.replace(/\\*/g, "")');
  if (!coach.includes("Do not use markdown formatting")) {
    coach = coach.replace(/(systemInstruction\s*:\s*["`'])/g, '$1Do not use markdown formatting, bolding, or asterisks (* or **) in chat responses. Output plain text only. ');
  }
  fs.writeFileSync(coachPath, coach);
  console.log("✅ Fixed CoachTab.tsx");
}

// 2. Fix App.tsx (Add iPad wakeup/visibility splash screen)
let appPath = "src/App.tsx";
if (fs.existsSync(appPath)) {
  let app = fs.readFileSync(appPath, "utf8");
  if (!app.includes("visibilitychange")) {
    const splashCode = `
  React.useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        setShowSplashScreen(true);
        setTimeout(() => setShowSplashScreen(false), 1500);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);
`;
    app = app.replace(/(return\s*\()/g, `${splashCode}\n  return (`);
    fs.writeFileSync(appPath, app);
  }
  console.log("✅ Fixed App.tsx");
}
