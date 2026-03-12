import { format, parseISO } from "date-fns";
import { enUS, tr } from "date-fns/locale";
import { useCallback, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useDragSelect } from "../../hooks/useDragSelect";
import {
    getUniqueTimeLabels,
    groupSlotsByDate,
} from "../../utils/slotGenerator";

export default function SlotGrid({ slots, selectedSlots, onSelectionChange }) {
  const { t, i18n } = useTranslation();
  const dateLocale = i18n.language === "tr" ? tr : enUS;
  const grouped = groupSlotsByDate(slots);
  const dates = Object.keys(grouped).sort();
  const timeLabels = getUniqueTimeLabels(slots);

  const selected =
    selectedSlots instanceof Set ? selectedSlots : new Set(selectedSlots || []);

  const handleSelectionChange = useCallback(
    (newSet) => {
      onSelectionChange(newSet);
    },
    [onSelectionChange],
  );

  const { isDragging, handlers } = useDragSelect(
    selected,
    handleSelectionChange,
  );

  // Global pointer up listener for ending drag outside grid
  useEffect(() => {
    const handleUp = () => handlers.onPointerUp();
    window.addEventListener("pointerup", handleUp);
    return () => window.removeEventListener("pointerup", handleUp);
  }, [handlers]);

  const toggleAllDay = (date) => {
    const daySlots = grouped[date] || [];
    const dayIds = daySlots.map((s) => s.id);
    const allSelected = dayIds.every((id) => selected.has(id));
    const next = new Set(selected);
    if (allSelected) {
      dayIds.forEach((id) => next.delete(id));
    } else {
      dayIds.forEach((id) => next.add(id));
    }
    onSelectionChange(next);
  };

  if (slots.length === 0) return null;

  return (
    <div className="overflow-x-auto no-select">
      <div
        className="inline-grid"
        style={{
          gridTemplateColumns: `80px repeat(${dates.length}, minmax(100px, 1fr))`,
        }}
      >
        {/* Header row: empty corner + date headers */}
        <div className="sticky left-0 bg-gray-50 z-10" />
        {dates.map((date) => {
          const parsed = parseISO(date);
          const daySlots = grouped[date] || [];
          const dayIds = daySlots.map((s) => s.id);
          const allSelected = dayIds.every((id) => selected.has(id));

          return (
            <div key={date} className="text-center px-1 pb-2">
              <div className="text-xs font-medium text-gray-500">
                {format(parsed, "EEE", { locale: dateLocale })}
              </div>
              <div className="text-sm font-semibold text-gray-900">
                {format(parsed, "d MMM", { locale: dateLocale })}
              </div>
              <button
                onClick={() => toggleAllDay(date)}
                className="mt-1 text-xs text-primary-600 hover:text-primary-700 bg-transparent border-none cursor-pointer"
              >
                {allSelected
                  ? t("participate.clearAll")
                  : t("participate.selectAll")}
              </button>
            </div>
          );
        })}

        {/* Time rows */}
        {timeLabels.map((label) => (
          <>
            <div
              key={`label-${label}`}
              className="sticky left-0 bg-gray-50 z-10 flex items-center justify-end pr-3 text-xs text-gray-500 font-medium"
              style={{ height: "40px" }}
            >
              {label.split(" – ")[0]}
            </div>
            {dates.map((date) => {
              const slot = (grouped[date] || []).find((s) => s.label === label);
              if (!slot) {
                return <div key={`${date}-${label}`} className="h-10" />;
              }

              const isSelected = selected.has(slot.id);

              return (
                <div
                  key={slot.id}
                  role="checkbox"
                  aria-checked={isSelected}
                  aria-label={`${format(parseISO(slot.date), "EEEE d MMMM", { locale: dateLocale })}, ${slot.label}`}
                  tabIndex={0}
                  className={`
                    h-10 mx-0.5 mb-0.5 rounded cursor-pointer border transition-colors duration-100
                    flex items-center justify-center text-xs
                    ${
                      isSelected
                        ? "bg-primary-500 border-primary-600 text-white"
                        : "bg-white border-gray-200 hover:bg-primary-50 hover:border-primary-200 text-gray-400"
                    }
                  `}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    handlers.onPointerDown(slot.id);
                  }}
                  onPointerEnter={() => handlers.onPointerEnter(slot.id)}
                  onKeyDown={(e) => {
                    if (e.key === " " || e.key === "Enter") {
                      e.preventDefault();
                      const next = new Set(selected);
                      if (isSelected) next.delete(slot.id);
                      else next.add(slot.id);
                      onSelectionChange(next);
                    }
                  }}
                >
                  {isSelected ? "✓" : ""}
                </div>
              );
            })}
          </>
        ))}
      </div>
    </div>
  );
}
