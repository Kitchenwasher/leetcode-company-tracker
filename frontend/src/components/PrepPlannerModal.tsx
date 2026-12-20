import { useNavigate } from "react-router-dom";
import { CompanyMeta, Question, UserProgressItem } from "../types";
import { DEFAULT_STATE } from "../services/storage";
import { StudyHub } from "./StudyHub";
import { useAuth } from "../context/AuthContext";
export function PrepPlannerModal({
  isOpen,
  onClose,
  allQuestions,
  progress,
}: {
  isOpen: boolean;
  onClose: () => void;
  companies: Record<string, CompanyMeta>;
  allQuestions: Question[];
  progress: Record<string, UserProgressItem>;
  onSelectCompany: (id: string) => void;
}) {
  const navigate = useNavigate();
  const { user } = useAuth();
  if (!isOpen) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Preparation planner"
      className="fixed inset-0 z-50 bg-black/85 p-4 flex items-center justify-center"
    >
      <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-ec-hairline bg-ec-canvas p-4 text-ec-ink space-y-3">
        <button
          className="rounded-lg border border-ec-hairline px-3 py-2"
          onClick={onClose}
        >
          Close planner
        </button>
        <StudyHub
          initialTab="plan"
          questions={allQuestions}
          store={{
            ...DEFAULT_STATE,
            progress,
            selectedCompany: user.targetCompany || "google",
          }}
          onNavigateToProblem={(id) => {
            onClose();
            navigate(`/problem/${id}`);
          }}
        />
      </div>
    </div>
  );
}
