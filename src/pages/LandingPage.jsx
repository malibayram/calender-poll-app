import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import Button from "../components/ui/Button";
import { useAuth } from "../contexts/AuthContext";

export default function LandingPage() {
  const { t } = useTranslation();
  const { user } = useAuth();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6">
      {/* Hero */}
      <section className="py-20 sm:py-28 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight leading-tight max-w-3xl mx-auto">
          {t("landing.hero")}
        </h1>
        <p className="mt-6 text-lg text-gray-500 max-w-xl mx-auto">
          {t("landing.subtitle")}
        </p>
        <div className="mt-10 flex items-center justify-center gap-4">
          <Link to={user ? "/create" : "/register"}>
            <Button size="lg">{t("landing.cta")}</Button>
          </Link>
        </div>
        {!user && (
          <p className="mt-4 text-sm text-gray-400">
            {t("landing.loginPrompt")}{" "}
            <Link
              to="/login"
              className="text-primary-600 hover:text-primary-700 no-underline font-medium"
            >
              {t("landing.loginLink")}
            </Link>
          </p>
        )}
      </section>

      {/* Steps */}
      <section className="pb-20 sm:pb-28">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-3xl mx-auto">
          {[
            {
              num: "1",
              title: t("landing.step1Title"),
              desc: t("landing.step1Desc"),
              icon: (
                <svg
                  className="w-6 h-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
              ),
            },
            {
              num: "2",
              title: t("landing.step2Title"),
              desc: t("landing.step2Desc"),
              icon: (
                <svg
                  className="w-6 h-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                  />
                </svg>
              ),
            },
            {
              num: "3",
              title: t("landing.step3Title"),
              desc: t("landing.step3Desc"),
              icon: (
                <svg
                  className="w-6 h-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              ),
            },
          ].map((step) => (
            <div key={step.num} className="text-center px-4">
              <div className="w-12 h-12 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center mx-auto mb-4">
                {step.icon}
              </div>
              <h3 className="text-base font-semibold text-gray-900 mb-2">
                {step.title}
              </h3>
              <p className="text-sm text-gray-500">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
