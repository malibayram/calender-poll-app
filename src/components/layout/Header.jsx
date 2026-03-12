import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../../contexts/AuthContext";
import { signOut } from "../../services/auth";
import Button from "../ui/Button";
import Logo from "../ui/Logo";

export default function Header() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();

  const toggleLanguage = () => {
    const next = i18n.language === "tr" ? "en" : "tr";
    i18n.changeLanguage(next);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-2 text-gray-900 no-underline"
        >
          <Logo size={28} />
          <span className="font-semibold text-lg">{t("app.title")}</span>
        </Link>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleLanguage}
            className="text-xs font-medium text-gray-500 hover:text-gray-700 px-2 py-1 rounded border border-gray-200 hover:border-gray-300 transition-colors bg-transparent cursor-pointer"
            aria-label="Toggle language"
          >
            {i18n.language === "tr" ? "EN" : "TR"}
          </button>

          {user ? (
            <>
              <Link
                to="/my-polls"
                className="text-sm text-gray-600 hover:text-gray-900 no-underline"
              >
                {t("nav.myPolls")}
              </Link>
              <Link to="/create">
                <Button size="sm">{t("nav.createPoll")}</Button>
              </Link>
              <button
                onClick={handleSignOut}
                className="text-sm text-gray-500 hover:text-gray-700 bg-transparent border-none cursor-pointer"
              >
                {t("nav.logout")}
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm text-gray-600 hover:text-gray-900 no-underline"
              >
                {t("nav.login")}
              </Link>
              <Link to="/register">
                <Button size="sm">{t("nav.register")}</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
