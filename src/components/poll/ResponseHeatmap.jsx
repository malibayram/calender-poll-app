import { format, parseISO } from "date-fns";
import { enUS, tr } from "date-fns/locale";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
    getUniqueTimeLabels,
    groupSlotsByDate,
} from "../../utils/slotGenerator";

function getHeatColor(ratio) {
  if (ratio === 0) return "bg-gray-50 border-gray-200 text-gray-400";
  if (ratio === 1) return "bg-primary-500 border-primary-600 text-white";
  if (ratio >= 0.75) return "bg-green-400 border-green-500 text-white";
  if (ratio >= 0.5) return "bg-green-300 border-green-400 text-green-900";
  if (ratio >= 0.25) return "bg-green-200 border-green-300 text-green-800";
  return "bg-green-100 border-green-200 text-green-700";
}

export default function ResponseHeatmap({
  slots,
  overlapMap,
  totalParticipants,
}) {
  const { i18n } = useTranslation();
  const dateLocale = i18n.language === "tr" ? tr : enUS;
  const grouped = groupSlotsByDate(slots);
  const dates = Object.keys(grouped).sort();
  const timeLabels = getUniqueTimeLabels(slots);
  const [tooltip, setTooltip] = useState(null);

  if (slots.length === 0) return null;

  return (
    <div className="overflow-x-auto">
      <div
        className="inline-grid"
        style={{
          gridTemplateColumns: `80px repeat(${dates.length}, minmax(100px, 1fr))`,
        }}
      >
        {/* Header row */}
        <div className="sticky left-0 bg-gray-50 z-10" />
        {dates.map((date) => {
          const parsed = parseISO(date);
          return (
            <div key={date} className="text-center px-1 pb-2">
              <div className="text-xs font-medium text-gray-500">
                {format(parsed, "EEE", { locale: dateLocale })}
              </div>
              <div className="text-sm font-semibold text-gray-900">
                {format(parsed, "d MMM", { locale: dateLocale })}
              </div>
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

              const data = overlapMap[slot.id] || {
                count: 0,
                participants: [],
                ratio: 0,
              };
              const colorClass = getHeatColor(data.ratio);

              return (
                <div
                  key={slot.id}
                  className={`
                    h-10 mx-0.5 mb-0.5 rounded border cursor-pointer
                    flex items-center justify-center text-xs font-medium
                    transition-colors duration-100 relative
                    ${colorClass}
                  `}
                  onMouseEnter={() =>
                    setTooltip({ slotId: slot.id, data, slot })
                  }
                  onMouseLeave={() => setTooltip(null)}
                >
                  {totalParticipants > 0 && (
                    <span>
                      {data.count}/{totalParticipants}
                    </span>
                  )}

                  {/* Tooltip */}
                  {tooltip?.slotId === slot.id &&
                    data.participants.length > 0 && (
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-20 bg-gray-900 text-white text-xs rounded-lg px-3 py-2 shadow-lg whitespace-nowrap">
                        <div className="font-medium mb-1">{slot.label}</div>
                        {data.participants.map((name) => (
                          <div key={name}>✓ {name}</div>
                        ))}
                        <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-px">
                          <div className="border-4 border-transparent border-t-gray-900" />
                        </div>
                      </div>
                    )}
                </div>
              );
            })}
          </>
        ))}
      </div>
    </div>
  );
}
