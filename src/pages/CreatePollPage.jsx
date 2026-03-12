import { parse } from "date-fns";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import DateCalendar from "../components/poll/DateCalendar";
import DayTimeConfigurator from "../components/poll/DayTimeConfigurator";
import StepIndicator from "../components/poll/StepIndicator";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Select from "../components/ui/Select";
import Textarea from "../components/ui/Textarea";
import { useAuth } from "../contexts/AuthContext";
import { createPoll } from "../services/polls";
import {
    generateSlotsFromDateConfigs,
    groupSlotsByDate,
} from "../utils/slotGenerator";

const TIMEZONES = [
  "Europe/Istanbul",
  "Europe/London",
  "Europe/Berlin",
  "Europe/Paris",
  "Europe/Moscow",
  "America/New_York",
  "America/Chicago",
  "America/Los_Angeles",
  "Asia/Tokyo",
  "Asia/Shanghai",
  "Australia/Sydney",
  "UTC",
];

function getDefaultTimezone() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return TIMEZONES.includes(tz) ? tz : "Europe/Istanbul";
  } catch {
    return "Europe/Istanbul";
  }
}

export default function CreatePollPage() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    organizerName: user?.displayName || "",
    organizerEmail: user?.email || "",
    selectedDates: [],
    defaultTimeConfig: {
      startHour: "09:00",
      endHour: "17:00",
      slotDuration: 60,
      excludedRanges: [],
    },
    dateOverrides: {},
    timezone: getDefaultTimezone(),
    deadline: "",
    locationNote: "",
    links: { thesisPdf: "", googleDrive: "", github: "", huggingFace: "" },
  });

  const set = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const setLink = (field, value) => {
    setForm((prev) => ({
      ...prev,
      links: { ...prev.links, [field]: value },
    }));
  };

  // Preview generated slots
  const previewSlots = useMemo(() => {
    if (form.selectedDates.length === 0) return [];
    try {
      return generateSlotsFromDateConfigs({
        selectedDates: form.selectedDates,
        defaultTimeConfig: form.defaultTimeConfig,
        dateOverrides: form.dateOverrides,
      });
    } catch {
      return [];
    }
  }, [form.selectedDates, form.defaultTimeConfig, form.dateOverrides]);

  const groupedSlots = useMemo(
    () => groupSlotsByDate(previewSlots),
    [previewSlots],
  );

  const steps = [
    t("create.stepInfo"),
    t("create.stepSchedule"),
    t("create.stepReview"),
  ];

  const validateStep = (stepIndex) => {
    const errs = {};
    if (stepIndex === 0) {
      if (!form.title.trim()) errs.title = t("validation.required");
      if (!form.organizerName.trim())
        errs.organizerName = t("validation.required");
      if (!form.organizerEmail.trim())
        errs.organizerEmail = t("validation.required");
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.organizerEmail))
        errs.organizerEmail = t("validation.invalidEmail");
    }
    if (stepIndex === 1) {
      if (form.selectedDates.length === 0)
        errs.selectedDates = t("create.selectAtLeastOneDate");
      if (form.defaultTimeConfig.startHour >= form.defaultTimeConfig.endHour)
        errs.endHour = t("validation.endHourAfterStart");
    }
    return errs;
  };

  const nextStep = () => {
    const errs = validateStep(step);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setStep((s) => Math.min(s + 1, steps.length - 1));
  };

  const prevStep = () => {
    setErrors({});
    setStep((s) => Math.max(s - 1, 0));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const slots = generateSlotsFromDateConfigs({
        selectedDates: form.selectedDates,
        defaultTimeConfig: form.defaultTimeConfig,
        dateOverrides: form.dateOverrides,
      });

      const pollData = {
        organizerId: user.uid,
        title: form.title.trim(),
        description: form.description.trim(),
        organizerName: form.organizerName.trim(),
        organizerEmail: form.organizerEmail.trim(),
        timezone: form.timezone,
        // Legacy fields for compatibility
        startDate: form.selectedDates[0],
        endDate: form.selectedDates[form.selectedDates.length - 1],
        slotDuration: form.defaultTimeConfig.slotDuration,
        // New per-day config
        selectedDates: form.selectedDates,
        defaultTimeConfig: form.defaultTimeConfig,
        dateOverrides: form.dateOverrides,
        // Other
        deadline: form.deadline || null,
        locationNote: form.locationNote.trim(),
        links: form.links,
        generatedSlots: slots,
      };

      const pollId = await createPoll(pollData);
      toast.success(t("common.save"));
      navigate(`/poll/${pollId}/results`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const formatDateLabel = (dateStr) => {
    const date = parse(dateStr, "yyyy-MM-dd", new Date());
    return new Intl.DateTimeFormat(i18n.language, {
      weekday: "short",
      month: "short",
      day: "numeric",
    }).format(date);
  };

  const handleDatesChange = (dates) => {
    // Clean up overrides for removed dates
    const dateSet = new Set(dates);
    const newOverrides = {};
    for (const [d, config] of Object.entries(form.dateOverrides)) {
      if (dateSet.has(d)) newOverrides[d] = config;
    }
    setForm((prev) => ({
      ...prev,
      selectedDates: dates,
      dateOverrides: newOverrides,
    }));
    setErrors((prev) => ({ ...prev, selectedDates: undefined }));
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">
        {t("create.pageTitle")}
      </h1>
      <p className="text-sm text-gray-500 mb-6">{t("create.pageSubtitle")}</p>

      <StepIndicator steps={steps} currentStep={step} />

      {/* Step 0: Poll Information */}
      {step === 0 && (
        <Card>
          <Card.Header>
            <h2 className="text-base font-semibold text-gray-900">
              {t("create.pollInfo")}
            </h2>
          </Card.Header>
          <Card.Body className="space-y-4">
            <Input
              label={t("create.title")}
              name="title"
              placeholder={t("create.titlePlaceholder")}
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              error={errors.title}
              required
            />
            <Textarea
              label={t("create.description")}
              name="description"
              placeholder={t("create.descriptionPlaceholder")}
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label={t("create.organizerName")}
                name="organizerName"
                placeholder={t("create.organizerNamePlaceholder")}
                value={form.organizerName}
                onChange={(e) => set("organizerName", e.target.value)}
                error={errors.organizerName}
                required
              />
              <Input
                label={t("create.organizerEmail")}
                name="organizerEmail"
                type="email"
                placeholder={t("create.organizerEmailPlaceholder")}
                value={form.organizerEmail}
                onChange={(e) => set("organizerEmail", e.target.value)}
                error={errors.organizerEmail}
                required
              />
            </div>
          </Card.Body>
        </Card>
      )}

      {/* Step 1: Schedule */}
      {step === 1 && (
        <div className="space-y-6">
          <Card>
            <Card.Header>
              <h2 className="text-base font-semibold text-gray-900">
                {t("create.selectDates")}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {t("create.selectDatesHint")}
              </p>
            </Card.Header>
            <Card.Body>
              <DateCalendar
                selectedDates={form.selectedDates}
                onDatesChange={handleDatesChange}
              />
              {errors.selectedDates && (
                <p className="text-sm text-red-600 mt-2">
                  {errors.selectedDates}
                </p>
              )}
            </Card.Body>
          </Card>

          {form.selectedDates.length > 0 && (
            <Card>
              <Card.Header>
                <h2 className="text-base font-semibold text-gray-900">
                  {t("create.timeSettings")}
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  {t("create.timeSettingsHint")}
                </p>
              </Card.Header>
              <Card.Body>
                <DayTimeConfigurator
                  selectedDates={form.selectedDates}
                  defaultConfig={form.defaultTimeConfig}
                  onDefaultConfigChange={(config) =>
                    set("defaultTimeConfig", config)
                  }
                  dateOverrides={form.dateOverrides}
                  onDateOverridesChange={(overrides) =>
                    set("dateOverrides", overrides)
                  }
                />
                {errors.endHour && (
                  <p className="text-sm text-red-600 mt-2">{errors.endHour}</p>
                )}
              </Card.Body>
            </Card>
          )}

          {/* Live slot count */}
          {previewSlots.length > 0 && (
            <div className="bg-primary-50 rounded-xl px-5 py-3 flex items-center gap-3 border border-primary-100">
              <span className="text-2xl font-bold text-primary-600">
                {previewSlots.length}
              </span>
              <span className="text-sm text-primary-700">
                {t("create.slotCount", { count: previewSlots.length })}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Step 2: Review & Details */}
      {step === 2 && (
        <div className="space-y-6">
          {/* Additional Details */}
          <Card>
            <Card.Header>
              <h2 className="text-base font-semibold text-gray-900">
                {t("create.details")}
              </h2>
            </Card.Header>
            <Card.Body className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label={t("create.timezone")}
                  name="timezone"
                  value={form.timezone}
                  onChange={(e) => set("timezone", e.target.value)}
                  options={TIMEZONES.map((tz) => ({ value: tz, label: tz }))}
                />
                <Input
                  label={t("create.deadline")}
                  name="deadline"
                  type="date"
                  value={form.deadline}
                  onChange={(e) => set("deadline", e.target.value)}
                />
              </div>
              <Input
                label={t("create.locationNote")}
                name="locationNote"
                placeholder={t("create.locationPlaceholder")}
                value={form.locationNote}
                onChange={(e) => set("locationNote", e.target.value)}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label={t("create.thesisPdf")}
                  name="thesisPdf"
                  type="url"
                  placeholder="https://..."
                  value={form.links.thesisPdf}
                  onChange={(e) => setLink("thesisPdf", e.target.value)}
                />
                <Input
                  label={t("create.googleDrive")}
                  name="googleDrive"
                  type="url"
                  placeholder="https://..."
                  value={form.links.googleDrive}
                  onChange={(e) => setLink("googleDrive", e.target.value)}
                />
                <Input
                  label={t("create.github")}
                  name="github"
                  type="url"
                  placeholder="https://..."
                  value={form.links.github}
                  onChange={(e) => setLink("github", e.target.value)}
                />
                <Input
                  label={t("create.huggingFace")}
                  name="huggingFace"
                  type="url"
                  placeholder="https://..."
                  value={form.links.huggingFace}
                  onChange={(e) => setLink("huggingFace", e.target.value)}
                />
              </div>
            </Card.Body>
          </Card>

          {/* Preview */}
          <Card>
            <Card.Header>
              <h2 className="text-base font-semibold text-gray-900">
                {t("create.preview")}
              </h2>
            </Card.Header>
            <Card.Body className="space-y-4">
              {/* Summary stats */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-gray-50 rounded-lg px-3 py-2.5 text-center">
                  <p className="text-lg font-bold text-gray-900">
                    {form.selectedDates.length}
                  </p>
                  <p className="text-xs text-gray-500">
                    {t("create.datesLabel")}
                  </p>
                </div>
                <div className="bg-primary-50 rounded-lg px-3 py-2.5 text-center">
                  <p className="text-lg font-bold text-primary-600">
                    {previewSlots.length}
                  </p>
                  <p className="text-xs text-primary-600/70">
                    {t("create.slotsLabel")}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-lg px-3 py-2.5 text-center">
                  <p className="text-lg font-bold text-gray-900">
                    {form.defaultTimeConfig.slotDuration}m
                  </p>
                  <p className="text-xs text-gray-500">
                    {t("create.durationLabel")}
                  </p>
                </div>
              </div>

              {/* Slot timeline by date */}
              {Object.keys(groupedSlots).length > 0 && (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {Object.entries(groupedSlots).map(([date, slots]) => (
                    <div key={date} className="flex items-start gap-3">
                      <span className="text-xs font-medium text-gray-500 w-28 shrink-0 pt-1">
                        {formatDateLabel(date)}
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {slots.map((slot) => (
                          <span
                            key={slot.id}
                            className="text-[11px] px-2 py-0.5 rounded bg-primary-100 text-primary-700 font-medium"
                            title={slot.label}
                          >
                            {slot.label}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {previewSlots.length === 0 && (
                <p className="text-sm text-gray-500">{t("create.noSlots")}</p>
              )}
            </Card.Body>
          </Card>
        </div>
      )}

      {/* Navigation buttons */}
      <div className="flex items-center justify-between mt-8">
        <div>
          {step > 0 && (
            <Button variant="secondary" onClick={prevStep}>
              {t("common.back")}
            </Button>
          )}
        </div>
        <div>
          {step < steps.length - 1 ? (
            <Button onClick={nextStep}>{t("create.next")}</Button>
          ) : (
            <Button onClick={handleSubmit} loading={submitting} size="lg">
              {submitting ? t("create.creating") : t("create.createButton")}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
