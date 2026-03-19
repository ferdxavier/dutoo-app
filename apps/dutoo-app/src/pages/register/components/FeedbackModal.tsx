import { LuCircleAlert, LuCircleCheck } from "react-icons/lu";

interface FeedbackModalProps {
  isOpen: boolean;
  type: "success" | "error";
  title: string;
  message: string;
  onClose: () => void;
}

export function FeedbackModal({
  isOpen,
  type,
  title,
  message,
  onClose,
}: FeedbackModalProps) {
  if (!isOpen) return null;

  const isSuccess = type === "success";

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-sm rounded-4xl p-8 shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-300">
        <div className="flex flex-col items-center text-center">
          <div
            className={`p-4 rounded-3xl mb-4 ${isSuccess ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"}`}
          >
            {isSuccess ? (
              <LuCircleCheck size={48} />
            ) : (
              <LuCircleAlert size={48} />
            )}
          </div>
          <h3 className="text-xl font-black text-slate-800 uppercase italic tracking-tighter mb-2">
            {title}
          </h3>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-relaxed mb-8">
            {message}
          </p>
          <button
            onClick={onClose}
            className={`w-full py-4 rounded-2xl font-black text-xs uppercase transition-all shadow-lg ${
              isSuccess
                ? "bg-slate-900 text-white hover:bg-black"
                : "bg-red-600 text-white hover:bg-red-700"
            }`}
          >
            {isSuccess ? "Ir para o Login" : "Tentar Novamente"}
          </button>
        </div>
      </div>
    </div>
  );
}
