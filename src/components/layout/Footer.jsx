import { useTranslation } from "react-i18next";

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="border-t border-gray-200 bg-white mt-auto">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 text-center text-sm text-gray-400">
        {t("app.title")} &middot; {t("app.description")}
      </div>
    </footer>
  );
}
