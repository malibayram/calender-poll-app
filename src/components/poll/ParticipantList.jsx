import { useTranslation } from "react-i18next";

export default function ParticipantList({ responses }) {
  const { t } = useTranslation();

  if (!responses || responses.length === 0) return null;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left py-3 px-4 font-medium text-gray-600">
              {t("participate.yourName")}
            </th>
            <th className="text-left py-3 px-4 font-medium text-gray-600">
              {t("participate.yourEmail")}
            </th>
            <th className="text-right py-3 px-4 font-medium text-gray-600">
              {t("results.slotsSelected")}
            </th>
          </tr>
        </thead>
        <tbody>
          {responses.map((r) => (
            <tr key={r.id} className="border-b border-gray-100">
              <td className="py-3 px-4 text-gray-900 font-medium">
                {r.participantName}
              </td>
              <td className="py-3 px-4 text-gray-500">
                {r.participantEmail || "—"}
              </td>
              <td className="py-3 px-4 text-right text-gray-600">
                {(r.selectedSlots || []).length}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
