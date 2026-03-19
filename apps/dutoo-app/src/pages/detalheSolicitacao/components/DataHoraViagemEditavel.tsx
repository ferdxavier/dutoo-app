import React, { useState } from "react";
import toast from "react-hot-toast";
import { LuLoader, LuPencil, LuSave, LuX } from "react-icons/lu";

interface Props {
  dtInicio: string; // Ex: "09/02/2026"
  hrInicio: string; // Ex: "21:00"
  editable: boolean;
  onSave: (data: { dtInicio: string; hrInicio: string }) => Promise<void>;
}

export const DataHoraViagemEditavel: React.FC<Props> = ({
  dtInicio,
  hrInicio,
  editable,
  onSave,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);

  const [tempDate, setTempDate] = useState("");
  const [tempTime, setTempTime] = useState("");

  const handleHabilitarEdicao = () => {
    const [dia, mes, ano] = dtInicio.split("/");
    setTempDate(`${ano}-${mes}-${dia}`);
    setTempTime(hrInicio);
    setIsEditing(editable && true);
  };

  const handleSalvar = async () => {
    // 1. Converter data original para comparação
    const [diaOrig, mesOrig, anoOrig] = dtInicio.split("/");
    const dataOriginalFormatada = `${anoOrig}-${mesOrig}-${diaOrig}`;

    const semAlteracao =
      tempDate === dataOriginalFormatada && tempTime === hrInicio;

    if (semAlteracao) {
      setIsActionLoading(true);
      setTimeout(() => {
        setIsActionLoading(false);
        setIsEditing(false);
      }, 500);
      return;
    }

    // 4. Validação de Data Real, Retroativa e Limite de 1 Ano
    const selecionada = new Date(`${tempDate}T${tempTime}:00`);
    const agora = new Date();

    // Calcula a data limite (exatamente 365 dias à frente)
    const dataLimite = new Date();
    dataLimite.setDate(agora.getDate() + 365);

    // Validação de data inexistente
    const anoEntendido = selecionada.getFullYear();
    const mesEntendido = String(selecionada.getMonth() + 1).padStart(2, "0");
    const diaEntendido = String(selecionada.getDate()).padStart(2, "0");
    const dataVerificacao = `${anoEntendido}-${mesEntendido}-${diaEntendido}`;

    if (isNaN(selecionada.getTime()) || dataVerificacao !== tempDate) {
      return toast.error("Esta data não existe.");
    }

    // A. Validação Retroativa
    if (selecionada < agora) {
      return toast.error("A data de saída não pode ser retroativa.");
    }

    // B. Validação de 1 Ano (365 dias)
    if (selecionada >= dataLimite) {
      return toast.error(
        "A viagem não pode ser agendada com mais de 1 ano de antecedência.",
      );
    }

    // 5. Execução do Salvamento
    setIsActionLoading(true);
    try {
      const [ano, mes, dia] = tempDate.split("-");
      const dataParaEnviar = `${dia}/${mes}/${ano}`;

      await onSave({
        dtInicio: dataParaEnviar,
        hrInicio: tempTime,
      });

      setIsEditing(false);
    } catch (error) {
      console.error("Erro ao salvar data/hora:", error);
    } finally {
      setIsActionLoading(false);
    }
  };

  return (
    <div className="flex items-start h-10 overflow-hidden">
      <div className="flex flex-col w-23 shrink-0">
        {!isEditing ? (
          <div className={`flex flex-col group`}>
            <p className="text-[11px] font-black text-slate-700 h-5 flex items-center leading-none tracking-tighter">
              {dtInicio}
            </p>
            <p className="text-[11px] font-bold text-blue-500 h-5 flex items-center leading-none">
              {hrInicio}
            </p>
          </div>
        ) : (
          <div className="flex flex-col animate-in fade-in duration-150">
            <input
              type="date"
              className="text-[10px] font-bold text-slate-700 outline-none border border-slate-400 rounded-sm px-1 bg-white h-5 w-full m-0 p-0 leading-none appearance-none"
              style={{ fontSize: "10px" }}
              value={tempDate}
              onChange={(e) => setTempDate(e.target.value)}
            />
            <input
              type="time"
              className="text-[10px] font-bold text-slate-700 outline-none border border-slate-400 rounded-sm px-1 bg-white h-5 w-full mt-0"
              value={tempTime}
              onChange={(e) => setTempTime(e.target.value)}
            />
          </div>
        )}
      </div>

      <div className="flex flex-col items-center justify-start ml-2 w-6 h-10 shrink-0 border-l border-transparent">
        {!isEditing ? (
          <>
            {editable && (
              <button
                onClick={handleHabilitarEdicao}
                className="text-slate-400 hover:text-emerald-500 transition-colors h-5 flex items-center justify-center"
              >
                <LuPencil size={15} />
              </button>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-between h-10 border-l border-slate-100 pl-1 py-0.5">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsEditing(false);
              }}
              className="text-slate-400 hover:text-red-500 transition-colors"
              disabled={isActionLoading}
            >
              <LuX size={16} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleSalvar();
              }}
              disabled={isActionLoading}
              className="text-emerald-500 hover:text-emerald-600 transition-colors"
            >
              {isActionLoading ? (
                <LuLoader size={15} className="animate-spin" />
              ) : (
                <LuSave size={15} />
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
