import { format, parseISO } from "date-fns";
import { enUS, tr } from "date-fns/locale";
import { useTranslation } from "react-i18next";
import Badge from "../ui/Badge";

export default function BestSlotsPanel({
  bestSlots,
  allSlots,
  allParticipantNames,
  totalParticipants,
}) {
  const { t, i18n } = useTranslation();
  const dateLocale = i18n.language === "tr" ? tr : enUS;
  const { perfect, nearPerfect } = bestSlots;

  const slotMap = {};
  allSlots.forEach((s) => {
    slotMap[s.id] = s;
  });

  if (perfect.length === 0 && nearPerfect.length === 0) {
    return (
      <div className="text-center py-8 text-sm text-gray-500">
        {t("results.noBestSlots")}
      </div>
    );
  }

  const renderSlot = (item, isPerfect) => {
    const slot = slotMap[item.slotId];
    if (!slot) return null;
    const parsed = parseISO(slot.date);
    const missing = allParticipantNames.filter(
      (n) => !item.participants.includes(n),
    );

    return (
      <div
        key={item.slotId}
        className={`flex items-start gap-4 p-4 rounded-lg border ${
          isPerfect
            ? "border-primary-200 bg-primary-50"
            : "border-gray-200 bg-white"
        }`}
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold text-gray-900">
              {format(parsed, "EEEE, d MMMM yyyy", { locale: dateLocale })}
            </span>
            {isPerfect && (
              <Badge variant="primary">{t("results.allAvailable")}</Badge>
            )}
          </div>
          <div className="text-sm text-gray-600 mb-2">{slot.label}</div>
          <div className="flex items-center gap-2">
            <Badge variant={isPerfect ? "success" : "default"}>
              {t("results.available", {
                count: item.count,
                total: totalParticipants,
              })}
            </Badge>
            {missing.length > 0 && (
              <span className="text-xs text-gray-500">
                {t("results.missing")}: {missing.join(", ")}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-3">
      {perfect.map((item) => renderSlot(item, true))}
      {nearPerfect.map((item) => renderSlot(item, false))}
    </div>
  );
}
