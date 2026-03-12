import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import EmptyState from "../components/ui/EmptyState";
import LoadingState from "../components/ui/LoadingState";
import Modal from "../components/ui/Modal";
import { useAuth } from "../contexts/AuthContext";
import { deletePoll, getMyPolls } from "../services/polls";

export default function MyPollsPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    if (!user) return;
    getMyPolls(user.uid)
      .then(setPolls)
      .catch(() => toast.error(t("common.error")))
      .finally(() => setLoading(false));
  }, [user, t]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deletePoll(deleteTarget.id);
      setPolls((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      toast.success(t("common.delete"));
    } catch {
      toast.error(t("common.error"));
    }
    setDeleteTarget(null);
  };

  const copyLink = (pollId) => {
    const url = `${window.location.origin}/poll/${pollId}`;
    navigator.clipboard.writeText(url);
    toast.success(t("common.linkCopied"));
  };

  if (loading) return <LoadingState message={t("common.loading")} />;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          {t("myPolls.pageTitle")}
        </h1>
        <Link to="/create">
          <Button>{t("nav.createPoll")}</Button>
        </Link>
      </div>

      {polls.length === 0 ? (
        <EmptyState
          icon={
            <svg
              className="w-12 h-12"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          }
          title={t("myPolls.empty")}
          action={
            <Link to="/create">
              <Button>{t("myPolls.createFirst")}</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {polls.map((poll) => (
            <Card key={poll.id}>
              <Card.Body>
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-base font-semibold text-gray-900 truncate">
                        {poll.title}
                      </h3>
                      <Badge
                        variant={poll.status === "open" ? "success" : "default"}
                      >
                        {poll.status === "open"
                          ? t("results.open")
                          : t("results.closed")}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-500">
                      {poll.startDate} — {poll.endDate}
                    </p>
                    <p className="text-sm text-gray-400 mt-1">
                      {t("myPolls.slots", {
                        count: (poll.generatedSlots || []).length,
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Link to={`/poll/${poll.id}/results`}>
                      <Button variant="secondary" size="sm">
                        {t("myPolls.viewResults")}
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyLink(poll.id)}
                    >
                      {t("myPolls.copyLink")}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteTarget(poll)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      {t("myPolls.delete")}
                    </Button>
                  </div>
                </div>
              </Card.Body>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title={t("common.delete")}
      >
        <p className="text-sm text-gray-600 mb-6">
          {t("myPolls.confirmDelete", { title: deleteTarget?.title })}
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
            {t("common.cancel")}
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            {t("common.delete")}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
