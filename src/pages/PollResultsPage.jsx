import { format, parseISO } from "date-fns";
import { enUS, tr } from "date-fns/locale";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";
import BestSlotsPanel from "../components/poll/BestSlotsPanel";
import ParticipantList from "../components/poll/ParticipantList";
import ResponseHeatmap from "../components/poll/ResponseHeatmap";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import ErrorState from "../components/ui/ErrorState";
import LoadingState from "../components/ui/LoadingState";
import Modal from "../components/ui/Modal";
import { useAuth } from "../contexts/AuthContext";
import { closePoll, deletePoll, getPoll } from "../services/polls";
import { subscribeToResponses } from "../services/responses";
import {
    computeOverlap,
    generateCsv,
    getBestSlots,
} from "../utils/overlapCalculator";

export default function PollResultsPage() {
  const { pollId } = useParams();
  const { t, i18n } = useTranslation();
  const dateLocale = i18n.language === "tr" ? tr : enUS;
  const { user } = useAuth();
  const navigate = useNavigate();

  const [poll, setPoll] = useState(null);
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    getPoll(pollId)
      .then((data) => {
        if (!data) {
          setError("not_found");
          return;
        }
        if (data.organizerId !== user?.uid) {
          setError("forbidden");
          return;
        }
        setPoll(data);
      })
      .catch(() => setError("error"))
      .finally(() => setLoading(false));
  }, [pollId, user]);

  // Real-time response subscription
  useEffect(() => {
    if (!poll) return;
    const unsubscribe = subscribeToResponses(pollId, setResponses);
    return unsubscribe;
  }, [poll, pollId]);

  const overlapMap = useMemo(() => computeOverlap(responses), [responses]);
  const allSlots = poll?.generatedSlots || [];
  const allParticipantNames = responses.map((r) => r.participantName);
  const bestSlots = useMemo(
    () => getBestSlots(overlapMap, allSlots, responses.length),
    [overlapMap, allSlots, responses.length],
  );

  const shareUrl = `${window.location.origin}/poll/${pollId}`;

  const copyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    toast.success(t("common.linkCopied"));
  };

  const copySummary = () => {
    if (bestSlots.perfect.length === 0 && bestSlots.nearPerfect.length === 0)
      return;
    const best = bestSlots.perfect[0] || bestSlots.nearPerfect[0];
    const slot = allSlots.find((s) => s.id === best.slotId);
    if (!slot) return;
    const parsed = parseISO(slot.date);
    const text = t("results.bestSlotSummary", {
      date: format(parsed, "EEEE, d MMMM yyyy", { locale: dateLocale }),
      time: slot.label,
      count: best.count,
      total: responses.length,
    });
    navigator.clipboard.writeText(text);
    toast.success(t("results.copied"));
  };

  const handleClose = async () => {
    try {
      await closePoll(pollId);
      setPoll((prev) => ({ ...prev, status: "closed" }));
      toast.success(t("results.closed"));
    } catch {
      toast.error(t("common.error"));
    }
    setShowCloseModal(false);
  };

  const handleDelete = async () => {
    try {
      await deletePoll(pollId);
      navigate("/my-polls");
      toast.success(t("common.delete"));
    } catch {
      toast.error(t("common.error"));
    }
    setShowDeleteModal(false);
  };

  const handleExportCsv = () => {
    const csv = generateCsv(responses, allSlots);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${poll.title.replace(/[^a-z0-9]/gi, "_")}_responses.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <LoadingState message={t("common.loading")} />;
  if (error === "not_found")
    return <ErrorState message={t("notFound.message")} />;
  if (error === "forbidden")
    return <ErrorState message="You don't have access to this poll." />;
  if (error) return <ErrorState message={t("common.error")} />;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">
              {poll.title}
            </h1>
            {poll.description && (
              <p className="text-gray-600">{poll.description}</p>
            )}
          </div>
          <Badge variant={poll.status === "open" ? "success" : "default"}>
            {poll.status === "open" ? t("results.open") : t("results.closed")}
          </Badge>
        </div>
      </div>

      {/* Summary & Share */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <Card>
          <Card.Body className="text-center">
            <div className="text-2xl font-bold text-gray-900">
              {allSlots.length}
            </div>
            <div className="text-sm text-gray-500">
              {t("results.totalSlots")}
            </div>
          </Card.Body>
        </Card>
        <Card>
          <Card.Body className="text-center">
            <div className="text-2xl font-bold text-gray-900">
              {responses.length}
            </div>
            <div className="text-sm text-gray-500">
              {t("results.responses")}
            </div>
          </Card.Body>
        </Card>
        <Card>
          <Card.Body className="text-center">
            <div className="text-2xl font-bold text-primary-600">
              {bestSlots.perfect.length}
            </div>
            <div className="text-sm text-gray-500">
              {t("results.allAvailable")}
            </div>
          </Card.Body>
        </Card>
      </div>

      {/* Share Link */}
      <Card className="mb-8">
        <Card.Body>
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium text-gray-700 shrink-0">
              {t("results.shareLink")}:
            </label>
            <input
              readOnly
              value={shareUrl}
              className="flex-1 text-sm bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-600"
              onFocus={(e) => e.target.select()}
            />
            <Button variant="secondary" size="sm" onClick={copyLink}>
              {t("results.copyLink")}
            </Button>
          </div>
        </Card.Body>
      </Card>

      {responses.length === 0 ? (
        <Card>
          <Card.Body className="py-16 text-center">
            <p className="text-gray-500 text-sm">
              {t("results.noResponsesMessage")}
            </p>
          </Card.Body>
        </Card>
      ) : (
        <>
          {/* Best Slots */}
          <Card className="mb-8">
            <Card.Header>
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-gray-900">
                  {t("results.bestSlots")}
                </h2>
                {(bestSlots.perfect.length > 0 ||
                  bestSlots.nearPerfect.length > 0) && (
                  <Button variant="ghost" size="sm" onClick={copySummary}>
                    {t("results.copySummary")}
                  </Button>
                )}
              </div>
            </Card.Header>
            <Card.Body>
              <BestSlotsPanel
                bestSlots={bestSlots}
                allSlots={allSlots}
                allParticipantNames={allParticipantNames}
                totalParticipants={responses.length}
              />
            </Card.Body>
          </Card>

          {/* Heatmap */}
          <Card className="mb-8">
            <Card.Header>
              <h2 className="text-base font-semibold text-gray-900">
                {t("results.heatmap")}
              </h2>
            </Card.Header>
            <Card.Body>
              <ResponseHeatmap
                slots={allSlots}
                overlapMap={overlapMap}
                totalParticipants={responses.length}
              />
            </Card.Body>
          </Card>

          {/* Participants */}
          <Card className="mb-8">
            <Card.Header>
              <h2 className="text-base font-semibold text-gray-900">
                {t("results.participants")} ({responses.length})
              </h2>
            </Card.Header>
            <Card.Body>
              <ParticipantList responses={responses} />
            </Card.Body>
          </Card>
        </>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        <div className="flex gap-3">
          {responses.length > 0 && (
            <Button variant="secondary" size="sm" onClick={handleExportCsv}>
              {t("results.exportCsv")}
            </Button>
          )}
        </div>
        <div className="flex gap-3">
          {poll.status === "open" && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowCloseModal(true)}
            >
              {t("results.closePoll")}
            </Button>
          )}
          <Button
            variant="danger"
            size="sm"
            onClick={() => setShowDeleteModal(true)}
          >
            {t("results.deletePoll")}
          </Button>
        </div>
      </div>

      {/* Close Modal */}
      <Modal
        open={showCloseModal}
        onClose={() => setShowCloseModal(false)}
        title={t("results.closePoll")}
      >
        <p className="text-sm text-gray-600 mb-6">
          {t("results.confirmClose")}
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setShowCloseModal(false)}>
            {t("common.cancel")}
          </Button>
          <Button onClick={handleClose}>{t("results.closePoll")}</Button>
        </div>
      </Modal>

      {/* Delete Modal */}
      <Modal
        open={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title={t("results.deletePoll")}
      >
        <p className="text-sm text-gray-600 mb-6">
          {t("results.confirmDelete")}
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            {t("common.cancel")}
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            {t("results.deletePoll")}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
