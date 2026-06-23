import { useState, useMemo } from "react";
import { translations } from "../translations";

export function useLocale() {
  const [lang, setLang] = useState<"en" | "zh">("zh");
  const t = useMemo(() => translations[lang], [lang]);
  const toggleLang = () => setLang((l) => (l === "zh" ? "en" : "zh"));

  return { lang, setLang, toggleLang, t };
}
