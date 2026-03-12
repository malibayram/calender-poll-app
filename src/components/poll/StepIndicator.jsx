export default function StepIndicator({ steps, currentStep }) {
  return (
    <nav
      className="flex items-center justify-center mb-8"
      aria-label="Progress"
    >
      {steps.map((label, i) => {
        const completed = i < currentStep;
        const active = i === currentStep;

        return (
          <div key={i} className="flex items-center">
            {i > 0 && (
              <div
                className={`w-10 sm:w-16 h-0.5 mx-1 sm:mx-2 transition-colors ${
                  completed ? "bg-primary-600" : "bg-gray-200"
                }`}
              />
            )}
            <div className="flex flex-col items-center min-w-0">
              <div
                className={`
                  w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-all
                  ${completed ? "bg-primary-600 border-primary-600 text-white" : ""}
                  ${active ? "border-primary-600 text-primary-600 bg-white" : ""}
                  ${!completed && !active ? "border-gray-300 text-gray-400 bg-white" : ""}
                `}
              >
                {completed ? (
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                ) : (
                  i + 1
                )}
              </div>
              <span
                className={`mt-1.5 text-xs font-medium whitespace-nowrap ${
                  active || completed ? "text-primary-600" : "text-gray-400"
                }`}
              >
                {label}
              </span>
            </div>
          </div>
        );
      })}
    </nav>
  );
}
