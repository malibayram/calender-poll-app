import {
    addMonths,
    eachDayOfInterval,
    endOfMonth,
    endOfWeek,
    format,
    isBefore,
    isSameDay,
    isSameMonth,
    startOfDay,
    startOfMonth,
    startOfWeek,
    subMonths,
} from "date-fns";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";

const DAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

export default function DateCalendar({ selectedDates = [], onDatesChange }) {
  const { t, i18n } = useTranslation();
  const today = startOfDay(new Date());
  const [viewMonth, setViewMonth] = useState(today);

  const monthStart = startOfMonth(viewMonth);
  const monthEnd = endOfMonth(viewMonth);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const calDays = eachDayOfInterval({ start: calStart, end: calEnd });

  const monthLabel = new Intl.DateTimeFormat(i18n.language, {
    month: "long",
    year: "numeric",
  }).format(viewMonth);

  const selectedSet = new Set(selectedDates);

  const isSelected = useCallback(
    (day) => selectedSet.has(format(day, "yyyy-MM-dd")),
    [selectedSet],
  );

  const toggleDate = (day) => {
    const dateStr = format(day, "yyyy-MM-dd");
    const next = isSelected(day)
      ? selectedDates.filter((d) => d !== dateStr)
      : [...selectedDates, dateStr].sort();
    onDatesChange(next);
  };

  const selectWeekdays = () => {
    const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });
    const weekdays = monthDays
      .filter((d) => !isBefore(d, today) && d.getDay() >= 1 && d.getDay() <= 5)
      .map((d) => format(d, "yyyy-MM-dd"));
    onDatesChange([...new Set([...selectedDates, ...weekdays])].sort());
  };

  const clearMonth = () => {
    const monthDays = new Set(
      eachDayOfInterval({ start: monthStart, end: monthEnd }).map((d) =>
        format(d, "yyyy-MM-dd"),
      ),
    );
    onDatesChange(selectedDates.filter((d) => !monthDays.has(d)));
  };

  return (
    <div className="select-none">
      {/* Month navigation */}
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={() => setViewMonth((m) => subMonths(m, 1))}
          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
        >
          <ChevronLeftIcon />
        </button>
        <h3 className="text-base font-semibold text-gray-900 capitalize">
          {monthLabel}
        </h3>
        <button
          type="button"
          onClick={() => setViewMonth((m) => addMonths(m, 1))}
          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
        >
          <ChevronRightIcon />
        </button>
      </div>

      {/* Quick actions */}
      <div className="flex gap-2 mb-3">
        <button
          type="button"
          onClick={selectWeekdays}
          className="text-xs px-3 py-1 rounded-full bg-primary-50 text-primary-700 hover:bg-primary-100 font-medium transition-colors"
        >
          {t("create.selectWeekdays")}
        </button>
        <button
          type="button"
          onClick={clearMonth}
          className="text-xs px-3 py-1 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 font-medium transition-colors"
        >
          {t("create.clearMonth")}
        </button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 mb-1">
        {DAY_KEYS.map((d) => (
          <div
            key={d}
            className="text-center text-xs font-medium text-gray-400 py-1.5"
          >
            {t(`days.${d}`)}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {calDays.map((day) => {
          const inMonth = isSameMonth(day, viewMonth);
          const isPast = isBefore(day, today);
          const selected = isSelected(day);
          const isCurrentDay = isSameDay(day, today);
          const disabled = !inMonth || isPast;

          return (
            <button
              key={format(day, "yyyy-MM-dd")}
              type="button"
              disabled={disabled}
              onClick={() => toggleDate(day)}
              className={`
                h-10 rounded-lg text-sm font-medium transition-all duration-150
                ${disabled ? "text-gray-300 cursor-default" : "cursor-pointer"}
                ${!disabled && !selected ? "text-gray-700 hover:bg-primary-50 hover:text-primary-700" : ""}
                ${selected ? "bg-primary-600 text-white shadow-sm hover:bg-primary-700" : ""}
                ${isCurrentDay && !selected ? "ring-2 ring-inset ring-primary-400 font-semibold" : ""}
              `}
            >
              {format(day, "d")}
            </button>
          );
        })}
      </div>

      {/* Selected count */}
      {selectedDates.length > 0 && (
        <p className="text-sm text-primary-600 font-medium mt-3">
          {t("create.datesSelected", { count: selectedDates.length })}
        </p>
      )}
    </div>
  );
}

function ChevronLeftIcon() {
  return (
    <svg
      className="w-5 h-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg
      className="w-5 h-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
    </svg>
  );
}
