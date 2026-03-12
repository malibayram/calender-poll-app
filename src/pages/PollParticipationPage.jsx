import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router";
import SlotGrid from "../components/poll/SlotGrid";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import ErrorState from "../components/ui/ErrorState";
import Input from "../components/ui/Input";
import LoadingState from "../components/ui/LoadingState";
import { getPoll } from "../services/polls";
import {
    getResponseByName,
    submitResponse,
    updateResponse,
} from "../services/responses";

export default function PollParticipationPage() {
  const { pollId } = useParams();
  const { t } = useTranslation();

  const [poll, setPoll] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [selectedSlots, setSelectedSlots] = useState(new Set());
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [existingResponse, setExistingResponse] = useState(null);
  const [showUpdatePrompt, setShowUpdatePrompt] = useState(false);

  useEffect(() => {
    getPoll(pollId)
      .then((data) => {
        if (!data) setError("not_found");
        else setPoll(data);
      })
      .catch(() => setError("error"))
      .finally(() => setLoading(false));
  }, [pollId]);

  const handleSelectionChange = useCallback((newSet) => {
    setSelectedSlots(newSet);
  }, []);

  const checkExisting = async () => {
    if (!name.trim()) return null;
    try {
      return await getResponseByName(pollId, name.trim());
    } catch {
      return null;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (selectedSlots.size === 0) {
      toast.error(t("participate.selected", { count: 0 }));
      return;
    }

    // Check for existing response
    const existing = await checkExisting();
    if (existing && !existingResponse) {
      setExistingResponse(existing);
      setShowUpdatePrompt(true);
      return;
    }

    setSubmitting(true);
    try {
      const data = {
        participantName: name.trim(),
        participantEmail: email.trim() || null,
        selectedSlots: Array.from(selectedSlots),
      };

      if (existingResponse) {
        await updateResponse(pollId, existingResponse.id, data);
      } else {
        await submitResponse(pollId, data);
      }

      setSubmitted(true);
      toast.success(t("participate.thankYou"));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = () => {
    setShowUpdatePrompt(false);
    // Load existing selections
    if (existingResponse) {
      setSelectedSlots(new Set(existingResponse.selectedSlots || []));
    }
  };

  const resetForm = () => {
    setName("");
    setEmail("");
    setSelectedSlots(new Set());
    setSubmitted(false);
    setExistingResponse(null);
  };

  if (loading) return <LoadingState message={t("common.loading")} />;
  if (error === "not_found")
    return <ErrorState message={t("notFound.message")} />;
  if (error) return <ErrorState message={t("common.error")} />;

  const isClosed = poll.status === "closed";
  const isExpired = poll.deadline && new Date(poll.deadline) < new Date();

  if (isClosed) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 text-center">
        <h1 className="text-xl font-semibold text-gray-900 mb-2">
          {t("participate.pollClosed")}
        </h1>
        <p className="text-gray-500">{t("participate.pollClosedMessage")}</p>
      </div>
    );
  }

  if (isExpired) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 text-center">
        <h1 className="text-xl font-semibold text-gray-900 mb-2">
          {t("participate.pollExpired")}
        </h1>
        <p className="text-gray-500">{t("participate.pollExpiredMessage")}</p>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg
            className="w-8 h-8 text-green-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <h1 className="text-xl font-semibold text-gray-900 mb-2">
          {t("participate.thankYou")}
        </h1>
        <p className="text-gray-500 mb-6">{t("participate.thankYouMessage")}</p>
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="secondary"
            onClick={() => {
              setSubmitted(false);
              setExistingResponse({
                id: existingResponse?.id,
                selectedSlots: Array.from(selectedSlots),
              });
            }}
          >
            {t("participate.editResponse")}
          </Button>
          <Button variant="ghost" onClick={resetForm}>
            {t("participate.submitAnother")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* Poll Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">{poll.title}</h1>
        {poll.description && (
          <p className="text-gray-600 mb-4">{poll.description}</p>
        )}
        <div className="flex flex-wrap gap-4 text-sm text-gray-500">
          <span>
            {t("participate.organizedBy")}:{" "}
            <strong>{poll.organizerName}</strong>
          </span>
          {poll.locationNote && (
            <span>
              {t("participate.location")}: {poll.locationNote}
            </span>
          )}
          <span>
            {t("participate.timezone")}: {poll.timezone}
          </span>
          {poll.deadline && (
            <span>
              {t("participate.deadline")}: {poll.deadline}
            </span>
          )}
        </div>

        {/* Resource Links */}
        {poll.links && Object.values(poll.links).some(Boolean) && (
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="text-sm text-gray-500">
              {t("participate.resources")}:
            </span>
            {poll.links.thesisPdf && (
              <a
                href={poll.links.thesisPdf}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-primary-600 hover:text-primary-700 no-underline"
              >
                Thesis PDF ↗
              </a>
            )}
            {poll.links.googleDrive && (
              <a
                href={poll.links.googleDrive}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-primary-600 hover:text-primary-700 no-underline"
              >
                Google Drive ↗
              </a>
            )}
            {poll.links.github && (
              <a
                href={poll.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-primary-600 hover:text-primary-700 no-underline"
              >
                GitHub ↗
              </a>
            )}
            {poll.links.huggingFace && (
              <a
                href={poll.links.huggingFace}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-primary-600 hover:text-primary-700 no-underline"
              >
                Hugging Face ↗
              </a>
            )}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit}>
        {/* Name & Email */}
        <Card className="mb-6">
          <Card.Body>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label={t("participate.yourName")}
                name="participantName"
                placeholder={t("participate.namePlaceholder")}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                label={t("participate.yourEmail")}
                name="participantEmail"
                type="email"
                placeholder={t("participate.emailPlaceholder")}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </Card.Body>
        </Card>

        {/* Slot Grid */}
        <Card className="mb-6">
          <Card.Header>
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                {t("participate.instructions")}
              </p>
              <Badge variant="primary">
                {t("participate.selected", { count: selectedSlots.size })}
              </Badge>
            </div>
          </Card.Header>
          <Card.Body>
            <SlotGrid
              slots={poll.generatedSlots || []}
              selectedSlots={selectedSlots}
              onSelectionChange={handleSelectionChange}
            />
          </Card.Body>
        </Card>

        {/* Submit */}
        <div className="flex justify-end">
          <Button type="submit" size="lg" loading={submitting}>
            {existingResponse
              ? t("participate.update")
              : submitting
                ? t("participate.submitting")
                : t("participate.submit")}
          </Button>
        </div>
      </form>

      {/* Update Prompt Modal */}
      {showUpdatePrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setShowUpdatePrompt(false)}
          />
          <div className="relative bg-white rounded-lg shadow-lg max-w-sm w-full mx-4 p-6 z-10">
            <p className="text-sm text-gray-700 mb-4">
              {t("participate.existingResponse")}
            </p>
            <div className="flex justify-end gap-3">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setShowUpdatePrompt(false);
                  setExistingResponse(null);
                }}
              >
                {t("participate.cancel")}
              </Button>
              <Button size="sm" onClick={handleUpdate}>
                {t("participate.update")}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
