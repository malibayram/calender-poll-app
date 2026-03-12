import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import Button from "../components/ui/Button";

export default function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
      <h1 className="text-6xl font-bold text-gray-200 mb-4">404</h1>
      <h2 className="text-xl font-semibold text-gray-900 mb-2">
        {t("notFound.title")}
      </h2>
      <p className="text-gray-500 mb-8">{t("notFound.message")}</p>
      <Link to="/">
        <Button variant="secondary">{t("notFound.goHome")}</Button>
      </Link>
    </div>
  );
}
