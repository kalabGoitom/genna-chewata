import { useState } from "react";
import App from "./App.jsx";
import StartScreen from "./components/StartScreen.jsx";

export default function Root() {
  const [started, setStarted] = useState(false);
  const [lang, setLang] = useState("en");

  if (started) return <App initialLang={lang} />;

  return (
    <StartScreen
      lang={lang}
      onToggleLang={() => setLang(lang === "en" ? "am" : "en")}
      onStart={() => setStarted(true)}
    />
  );
}
