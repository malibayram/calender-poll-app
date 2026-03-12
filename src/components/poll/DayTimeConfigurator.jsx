import { parse } from "date-fns";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import Button from "../ui/Button";
import Modal from "../ui/Modal";
import Select from "../ui/Select";

const HOUR_OPTIONS = Array.from({ length: 48 }, (_, i) => {
  const h = String(Math.floor(i / 2)).padStart(2, "0");
  const m = i % 2 === 0 ? "00" : "30";
  return { value: `${h}:${m}`, label: `${h}:${m}` };
});

const DURATION_PRESETS = [15, 20, 30, 45, 60, 90, 120];

function DurationPicker({ label, value, onChange }) {
  const { t } = useTranslation();
  const isPreset = DURATION_PRESETS.includes(value);

  return (
    <div className="space-y-1">
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <div className="flex gap-1.5">
        <select
          value={isPreset ? String(value) : "custom"}
          onChange={(e) => {
            const v = e.target.value;
            if (v === "custom") {
              onChange(value);
            } else {
              onChange(parseInt(v));
            }
          }}
          className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
        >
          {DURATION_PRESETS.map((d) => (
            <option key={d} value={String(d)}>
              {d} {t("create.minutes")}
            </option>
          ))}
          <option value="custom">{t("create.customDuration")}</option>
        </select>
        {!isPreset && (
          <input
            type="number"
            min="5"
            max="480"
            step="5"
            value={value}
            onChange={(e) => {
              const v = parseInt(e.target.value);
              if (v > 0) onChange(v);
            }}
            className="w-20 rounded-lg border border-gray-300 px-2 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
        )}
      </div>
    </div>
  );
}

export default function DayTimeConfigurator({
  selectedDates,
  defaultConfig,
  onDefaultConfigChange,
  dateOverrides,
  onDateOverridesChange,
}) {
  const { t, i18n } = useTranslation();
  const [expandedDate, setExpandedDate] = useState(null);
  const [copySourceDate, setCopySourceDate] = useState(null);
  const [copyModalOpen, setCopyModalOpen] = useState(false);
  const [copyTargets, setCopyTargets] = useState([]);

  const getEffectiveConfig = (dateStr) => {
    return dateOverrides[dateStr] || defaultConfig;
  };

  const hasOverride = (dateStr) => !!dateOverrides[dateStr];

  const setOverride = (dateStr, config) => {
    onDateOverridesChange({ ...dateOverrides, [dateStr]: config });
  };

  const removeOverride = (dateStr) => {
    const next = { ...dateOverrides };
    delete next[dateStr];
    onDateOverridesChange(next);
  };

  const updateOverrideField = (dateStr, field, value) => {
    const current = getEffectiveConfig(dateStr);
    setOverride(dateStr, { ...current, [field]: value });
  };

  const customizeDate = (dateStr) => {
    if (!hasOverride(dateStr)) {
      setOverride(dateStr, { ...defaultConfig });
    }
    setExpandedDate(dateStr);
  };

  const openCopyModal = (sourceDate) => {
    setCopySourceDate(sourceDate);
    setCopyTargets([]);
    setCopyModalOpen(true);
  };

  const applyCopy = () => {
    const sourceConfig = getEffectiveConfig(copySourceDate);
    const newOverrides = { ...dateOverrides };
    for (const target of copyTargets) {
      newOverrides[target] = { ...sourceConfig };
    }
    onDateOverridesChange(newOverrides);
    setCopyModalOpen(false);
  };

  const applyToAll = (sourceDate) => {
    const sourceConfig = getEffectiveConfig(sourceDate);
    const newOverrides = { ...dateOverrides };
    for (const d of selectedDates) {
      if (d !== sourceDate) {
        newOverrides[d] = { ...sourceConfig };
      }
    }
    onDateOverridesChange(newOverrides);
  };

  const formatDateLabel = (dateStr) => {
    const date = parse(dateStr, "yyyy-MM-dd", new Date());
    return new Intl.DateTimeFormat(i18n.language, {
      weekday: "short",
      month: "short",
      day: "numeric",
    }).format(date);
  };

  const updateDefaultField = (field, value) => {
    onDefaultConfigChange({ ...defaultConfig, [field]: value });
  };

  const addDefaultExclude = () => {
    onDefaultConfigChange({
      ...defaultConfig,
      excludedRanges: [
        ...defaultConfig.excludedRanges,
        { start: "12:00", end: "13:00" },
      ],
    });
  };

  const removeDefaultExclude = (index) => {
    onDefaultConfigChange({
      ...defaultConfig,
      excludedRanges: defaultConfig.excludedRanges.filter(
        (_, i) => i !== index,
      ),
    });
  };

  const updateDefaultExclude = (index, field, value) => {
    onDefaultConfigChange({
      ...defaultConfig,
      excludedRanges: defaultConfig.excludedRanges.map((r, i) =>
        i === index ? { ...r, [field]: value } : r,
      ),
    });
  };

  return (
    <div className="space-y-6">
      {/* Default Time Settings */}
      <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
        <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
          <SettingsIcon />
          {t("create.defaultSettings")}
        </h4>
        <div className="grid grid-cols-3 gap-3">
          <Select
            label={t("create.startHour")}
            value={defaultConfig.startHour}
            onChange={(e) => updateDefaultField("startHour", e.target.value)}
            options={HOUR_OPTIONS}
          />
          <Select
            label={t("create.endHour")}
            value={defaultConfig.endHour}
            onChange={(e) => updateDefaultField("endHour", e.target.value)}
            options={HOUR_OPTIONS}
          />
          <DurationPicker
            label={t("create.slotDuration")}
            value={defaultConfig.slotDuration}
            onChange={(v) => updateDefaultField("slotDuration", v)}
          />
        </div>

        {/* Excluded ranges */}
        <div className="mt-3">
          <label className="text-xs font-medium text-gray-600">
            {t("create.excludedRanges")}
          </label>
          {defaultConfig.excludedRanges.map((range, i) => (
            <div key={i} className="flex items-center gap-2 mt-1.5">
              <select
                value={range.start}
                onChange={(e) =>
                  updateDefaultExclude(i, "start", e.target.value)
                }
                className="block rounded-lg border border-gray-300 px-2 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {HOUR_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <span className="text-gray-400 text-sm">–</span>
              <select
                value={range.end}
                onChange={(e) => updateDefaultExclude(i, "end", e.target.value)}
                className="block rounded-lg border border-gray-300 px-2 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {HOUR_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => removeDefaultExclude(i)}
                className="text-gray-400 hover:text-red-500 transition-colors p-1"
              >
                <TrashIcon />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={addDefaultExclude}
            className="mt-2 text-xs text-primary-600 hover:text-primary-700 font-medium"
          >
            + {t("create.addExclude")}
          </button>
        </div>
      </div>

      {/* Per-day configuration */}
      {selectedDates.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-3">
            {t("create.perDayConfig")}
          </h4>
          <div className="space-y-2">
            {selectedDates.map((dateStr) => {
              const config = getEffectiveConfig(dateStr);
              const isCustom = hasOverride(dateStr);
              const isExpanded = expandedDate === dateStr;

              return (
                <div
                  key={dateStr}
                  className={`rounded-lg border transition-all ${
                    isCustom
                      ? "border-primary-200 bg-primary-50/30"
                      : "border-gray-200 bg-white"
                  }`}
                >
                  {/* Day header row */}
                  <div
                    className="flex items-center justify-between px-4 py-3 cursor-pointer"
                    onClick={() => setExpandedDate(isExpanded ? null : dateStr)}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-sm font-medium text-gray-900 whitespace-nowrap">
                        {formatDateLabel(dateStr)}
                      </span>
                      <span className="text-xs text-gray-500 truncate">
                        {config.startHour}–{config.endHour} •{" "}
                        {config.slotDuration} min
                      </span>
                      {isCustom && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary-100 text-primary-700 font-semibold uppercase tracking-wide shrink-0">
                          {t("create.custom")}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openCopyModal(dateStr);
                        }}
                        className="p-1.5 rounded-md text-gray-400 hover:text-primary-600 hover:bg-primary-50 transition-colors"
                        title={t("create.copyTo")}
                      >
                        <CopyIcon />
                      </button>
                      <ChevronIcon expanded={isExpanded} />
                    </div>
                  </div>

                  {/* Expanded edit area */}
                  {isExpanded && (
                    <div className="px-4 pb-4 border-t border-gray-100 pt-3 space-y-3">
                      <div className="grid grid-cols-3 gap-3">
                        <Select
                          label={t("create.startHour")}
                          value={config.startHour}
                          onChange={(e) => {
                            customizeDate(dateStr);
                            updateOverrideField(
                              dateStr,
                              "startHour",
                              e.target.value,
                            );
                          }}
                          options={HOUR_OPTIONS}
                        />
                        <Select
                          label={t("create.endHour")}
                          value={config.endHour}
                          onChange={(e) => {
                            customizeDate(dateStr);
                            updateOverrideField(
                              dateStr,
                              "endHour",
                              e.target.value,
                            );
                          }}
                          options={HOUR_OPTIONS}
                        />
                        <DurationPicker
                          label={t("create.slotDuration")}
                          value={config.slotDuration}
                          onChange={(v) => {
                            customizeDate(dateStr);
                            updateOverrideField(dateStr, "slotDuration", v);
                          }}
                        />
                      </div>

                      {/* Per-day excluded ranges */}
                      {isCustom &&
                        config.excludedRanges &&
                        config.excludedRanges.length > 0 && (
                          <div>
                            <label className="text-xs font-medium text-gray-600">
                              {t("create.excludedRanges")}
                            </label>
                            {config.excludedRanges.map((range, i) => (
                              <div
                                key={i}
                                className="flex items-center gap-2 mt-1.5"
                              >
                                <select
                                  value={range.start}
                                  onChange={(e) => {
                                    const newRanges = config.excludedRanges.map(
                                      (r, j) =>
                                        j === i
                                          ? { ...r, start: e.target.value }
                                          : r,
                                    );
                                    updateOverrideField(
                                      dateStr,
                                      "excludedRanges",
                                      newRanges,
                                    );
                                  }}
                                  className="block rounded-lg border border-gray-300 px-2 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                                >
                                  {HOUR_OPTIONS.map((o) => (
                                    <option key={o.value} value={o.value}>
                                      {o.label}
                                    </option>
                                  ))}
                                </select>
                                <span className="text-gray-400 text-sm">–</span>
                                <select
                                  value={range.end}
                                  onChange={(e) => {
                                    const newRanges = config.excludedRanges.map(
                                      (r, j) =>
                                        j === i
                                          ? { ...r, end: e.target.value }
                                          : r,
                                    );
                                    updateOverrideField(
                                      dateStr,
                                      "excludedRanges",
                                      newRanges,
                                    );
                                  }}
                                  className="block rounded-lg border border-gray-300 px-2 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                                >
                                  {HOUR_OPTIONS.map((o) => (
                                    <option key={o.value} value={o.value}>
                                      {o.label}
                                    </option>
                                  ))}
                                </select>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const newRanges =
                                      config.excludedRanges.filter(
                                        (_, j) => j !== i,
                                      );
                                    updateOverrideField(
                                      dateStr,
                                      "excludedRanges",
                                      newRanges,
                                    );
                                  }}
                                  className="text-gray-400 hover:text-red-500 transition-colors p-1"
                                >
                                  <TrashIcon />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => applyToAll(dateStr)}
                          className="text-xs text-primary-600 hover:text-primary-700 font-medium"
                        >
                          {t("create.applyToAll")}
                        </button>
                        {isCustom && (
                          <>
                            <span className="text-gray-300">|</span>
                            <button
                              type="button"
                              onClick={() => {
                                removeOverride(dateStr);
                                setExpandedDate(null);
                              }}
                              className="text-xs text-gray-500 hover:text-gray-700 font-medium"
                            >
                              {t("create.resetToDefault")}
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Copy Modal */}
      <Modal
        open={copyModalOpen}
        onClose={() => setCopyModalOpen(false)}
        title={t("create.copySettingsTitle")}
      >
        <div className="space-y-3">
          <p className="text-sm text-gray-600">
            {t("create.copySettingsDesc")}
          </p>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {selectedDates
              .filter((d) => d !== copySourceDate)
              .map((dateStr) => (
                <label
                  key={dateStr}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={copyTargets.includes(dateStr)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setCopyTargets((prev) => [...prev, dateStr]);
                      } else {
                        setCopyTargets((prev) =>
                          prev.filter((d) => d !== dateStr),
                        );
                      }
                    }}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-sm text-gray-700">
                    {formatDateLabel(dateStr)}
                  </span>
                </label>
              ))}
          </div>
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => {
                setCopyTargets(
                  selectedDates.filter((d) => d !== copySourceDate),
                );
              }}
              className="text-xs text-primary-600 hover:text-primary-700 font-medium"
            >
              {t("create.selectAllDates")}
            </button>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setCopyModalOpen(false)}
              >
                {t("common.cancel")}
              </Button>
              <Button
                size="sm"
                onClick={applyCopy}
                disabled={copyTargets.length === 0}
              >
                {t("create.applyCopy")}
              </Button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}

/* --- Icons --- */

function SettingsIcon() {
  return (
    <svg
      className="w-4 h-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
      />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg
      className="w-4 h-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
      />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg
      className="w-4 h-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
      />
    </svg>
  );
}

function ChevronIcon({ expanded }) {
  return (
    <svg
      className={`w-4 h-4 text-gray-400 transition-transform ${expanded ? "rotate-180" : ""}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}
