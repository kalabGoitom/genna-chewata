const TEXT = {
  en: {
    title: "Ye-Genna Chewata",
    about:
      "Genna is a traditional Ethiopian Christmas game played with curved sticks and a ball. This is a simple one-against-the-computer version.",
    rules: [
      "A match lasts 60 seconds.",
      "You are red. Move with the arrow keys or the on-screen arrows.",
      "Touch the ball to hit it.",
      "Score in the blue goal and protect the red one.",
      "After a goal, everyone returns to the start.",
      "The higher score wins. Equal scores are a draw.",
    ],
    start: "Start",
  },

  am: {
    title: "ገና",
    about:
      "ገና በባህላዊ መንገድ በበትርና በኳስ የሚጫወት የኢትዮጵያ ባህላዊ ጨዋታ ነው። ይህ ጨዋታ ከኮምፒውተር ጋር የሚጫወቱት ቀለል ያለ የገና ስሪት ነው።",
    rules: [
      "ጨዋታው ለ60 ሰከንድ ይቆያል።",
      "አንተ ቀይ ተጫዋች ነህ። ለመንቀሳቀስ የቀስት ቁልፎችን ተጠቀም።",
      "ኳሷን ለመምታት ወደ እሷ ቅረብና ንካት።",
      "ወደ ሰማያዊው ጎል በማስገባት ነጥብ አስቆጥር፤ ቀዩን ጎል ደግሞ ከጥቃት ጠብቅ።",
      "ጎል ከተቆጠረ በኋላ ተጫዋቾቹም ሆኑ ኳሷ ወደ መነሻ ቦታቸው ይመለሳሉ።",
      "በብዛት ጎል ያስቆጠረው ያሸንፋል። ሁለቱም እኩል ጎል ካስቆጠሩ ጨዋታው በአቻ ይጠናቀቃል።",
    ],
    start: "ጀምር",
  },
};

export default function StartScreen({ lang, onToggleLang, onStart }) {
  const t = TEXT[lang];

  return (
    <main className="game home">
      <h1>{t.title}</h1>
      <p>{t.about}</p>
      <ul className="rules">
        {t.rules.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
      <div className="home-actions">
        <button className="start" onClick={onStart}>
          {t.start}
        </button>
        <button onClick={onToggleLang}>
          {lang === "en" ? "አማርኛ" : "English"}
        </button>
      </div>
    </main>
  );
}
