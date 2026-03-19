import type { Passenger } from "@dutoo/core";
import { useEffect, useRef, type FormEvent } from "react";
import {
  LuBaby,
  LuPhone,
  LuShieldCheck,
  LuUserPlus,
  LuX,
} from "react-icons/lu";

export interface FormAddPassagerModalProps {
  newPassenger: Passenger;
  isProcessing: boolean;
  setNewPassenger: (value: Passenger) => void;
  setIsModalOpenAddPassenger: (value: boolean) => void;
  handleAddPassenger: () => void;
}

export function FormAddPassagerModal({
  newPassenger,
  setIsModalOpenAddPassenger,
  setNewPassenger,
  handleAddPassenger,
  isProcessing,
}: FormAddPassagerModalProps) {
  // Referência para o input de nome
  const nameInputRef = useRef<HTMLInputElement>(null);

  // Referência para guardar os dados originais e comparar no final
  const originalPassengerRef = useRef<Passenger | null>(null);

  // Efeito para focar e capturar o estado inicial
  useEffect(() => {
    // Armazena uma cópia dos dados como chegaram para comparação futura
    originalPassengerRef.current = { ...newPassenger };

    if (nameInputRef.current) {
      nameInputRef.current.focus();
      nameInputRef.current.select();
    }
  }, []);

  // Função que decide se envia para API ou apenas fecha (Semântica de Form)
  const handleVerifyAndSave = (e: FormEvent) => {
    e.preventDefault();

    const original = originalPassengerRef.current;

    // Comparação profunda ignorando espaços acidentais (.trim())
    const semAlteracao =
      original?.nome?.trim().toUpperCase() ===
        newPassenger.nome?.trim().toUpperCase() &&
      original?.situacao === newPassenger.situacao &&
      original?.tipoDoc === newPassenger.tipoDoc &&
      original?.numeroDoc?.trim().toUpperCase() ===
        newPassenger.numeroDoc?.trim().toUpperCase() &&
      original?.orgao?.toUpperCase() === newPassenger?.orgao?.toUpperCase() &&
      original?.telefone?.trim() === newPassenger.telefone?.trim() &&
      original?.criancaColo === newPassenger.criancaColo;

    if (semAlteracao) {
      setIsModalOpenAddPassenger(false);
    } else {
      // Houve mudança real: Dispara a lógica de salvamento
      handleAddPassenger();
    }
  };

  const handleClose = () => {
    setNewPassenger({
      idAntt: "",
      nome: "",
      situacao: "Brasileiro Maior",
      tipoDoc: "Carteira de Identidade",
      orgao: "SSP",
      numeroDoc: "",
      criancaColo: "NAO",
      telefone: "",
    });
    setIsModalOpenAddPassenger(false);
  };

  return (
    <div className="fixed inset-0 z-1000 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        onClick={() => setIsModalOpenAddPassenger(false)}
      />

      <form
        onSubmit={handleVerifyAndSave}
        className="bg-white rounded-4xl shadow-2xl w-full max-w-lg relative z-10 overflow-hidden border border-slate-100 animate-in zoom-in-95 duration-200"
      >
        {/* Header Estilizado */}
        <header className="px-8 py-4 bg-slate-50/50 border-b border-slate-100 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-slate-900 p-2 rounded-lg text-white">
              <LuUserPlus size={18} />
            </div>
            <h2 className="text-xl font-black text-slate-800 uppercase italic tracking-tighter">
              Adicionar Passageiro
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-2 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-full transition-all"
          >
            <LuX size={20} />
          </button>
        </header>

        <section className="p-8 space-y-5">
          {/* Nome */}
          <div>
            <label className="flex items-center gap-2 text-[10px] font-black uppercase text-slate-400 mb-1.5 ml-1">
              Nome Completo
            </label>
            <input
              ref={nameInputRef}
              type="text"
              required
              maxLength={60}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-700 focus:bg-white focus:border-slate-300 outline-none transition-all uppercase"
              value={newPassenger.nome}
              onChange={(e) =>
                setNewPassenger({ ...newPassenger, nome: e.target.value })
              }
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Situação */}
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 mb-1.5 ml-1 block">
                Situação
              </label>
              <select
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-700 outline-none focus:bg-white focus:border-slate-300"
                value={newPassenger.situacao || "Brasileiro Maior"}
                onChange={(e) => {
                  const s = e.target.value as Passenger["situacao"];
                  setNewPassenger({
                    ...newPassenger,
                    situacao: s,
                    criancaColo: "NAO",
                    tipoDoc:
                      s === "Estrangeiro"
                        ? "Passaporte Estrangeiro"
                        : "Carteira de Identidade",
                    orgao:
                      s === "Estrangeiro" ? "Passaporte Estrangeiro" : "SSP",
                  });
                }}
              >
                <option value="Brasileiro Maior">Brasileiro Maior</option>
                <option value="Brasileiro Adolescente">
                  Brasileiro Adolescente
                </option>
                <option value="Brasileiro Criança">Brasileiro Criança</option>
                <option value="Estrangeiro">Estrangeiro</option>
              </select>
            </div>

            {/* Tipo Documento */}
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 mb-1.5 ml-1 block">
                Tipo Documento
              </label>
              <select
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-700 outline-none focus:bg-white focus:border-slate-300"
                value={newPassenger.tipoDoc || ""}
                onChange={(e) => {
                  const doc = e.target.value as Passenger["tipoDoc"];
                  let org = "NA";
                  if (doc === "CPF") org = "RF";
                  else if (doc === "Carteira de Identidade") org = "SSP";
                  else if (doc) org = doc.substring(0, 60);

                  setNewPassenger({
                    ...newPassenger,
                    tipoDoc: doc,
                    orgao: org,
                  });
                }}
              >
                {newPassenger.situacao === "Estrangeiro" ? (
                  <>
                    <option value="Passaporte Estrangeiro">
                      Passaporte Estrangeiro
                    </option>
                    <option value="Cédula de Identidade de Estrange iro – CIE">
                      Cédula de Identidade de Estrange iro – CIE
                    </option>
                    <option value="Identidade diplomática ou consular">
                      Identidade diplomática ou consular
                    </option>
                    <option value="Outro documento legal de viagem">
                      Outro documento legal de viagem
                    </option>
                  </>
                ) : (
                  <>
                    <option value="Carteira de Identidade">
                      Carteira de Identidade
                    </option>
                    <option value="CPF">CPF</option>
                    <option value="Carteira Nacional de Habilitação – CNH">
                      Carteira Nacional de Habilitação – CNH
                    </option>
                    <option value="Passaporte Brasileiro">
                      Passaporte Brasileiro
                    </option>
                    <option value="Carteira de Trabalho">
                      Carteira de Trabalho
                    </option>
                    <option value="Carteira Profissional">
                      Carteira Profissional
                    </option>
                    <option value="Registro de Identificação Civil - RIC">
                      Registro de Identificação Civil - RIC
                    </option>
                    <option value="Autorização de Viagem – FUNAI">
                      Autorização de Viagem – FUNAI
                    </option>
                    {newPassenger.situacao === "Brasileiro Criança" && (
                      <option value="Certidão Nascimento">
                        Certidão Nascimento
                      </option>
                    )}
                  </>
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Colo */}
            <div>
              <label
                className={`text-[10px] font-black uppercase ${newPassenger.situacao !== "Brasileiro Criança" ? "text-slate-300" : "text-slate-400"} mb-1.5 ml-1 block`}
              >
                Colo?
              </label>
              <button
                type="button"
                disabled={newPassenger.situacao !== "Brasileiro Criança"}
                onClick={() =>
                  setNewPassenger({
                    ...newPassenger,
                    criancaColo:
                      newPassenger.criancaColo === "SIM" ? "NAO" : "SIM",
                  })
                }
                className={`w-full flex items-center justify-center gap-2 py-2.5 pr-4 pl-2 rounded-xl border-2 transition-all duration-200 active:scale-95 ${
                  newPassenger.situacao !== "Brasileiro Criança"
                    ? "bg-slate-100 border-slate-200 text-slate-300 cursor-not-allowed opacity-40"
                    : newPassenger.criancaColo === "SIM"
                      ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-100"
                      : "bg-white border-dashed border-slate-300 text-slate-500 hover:border-blue-400"
                }`}
              >
                <LuBaby
                  size={16}
                  className={
                    newPassenger.criancaColo === "SIM" ? "animate-bounce" : ""
                  }
                />
                <span className="text-[9px] font-black uppercase tracking-widest">
                  Criança de Colo
                </span>
              </button>
            </div>

            {/* Nº Documento */}
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 mb-1.5 ml-1 block">
                Nº Documento
              </label>
              <input
                type="text"
                required
                maxLength={60}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-700 outline-none focus:bg-white focus:border-slate-300"
                value={newPassenger.numeroDoc || ""}
                onChange={(e) =>
                  setNewPassenger({
                    ...newPassenger,
                    numeroDoc: e.target.value,
                  })
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Órgão Emissor */}
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 mb-1.5 ml-1 block">
                Órgão Emissor
              </label>
              <div className="relative">
                <LuShieldCheck
                  size={14}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"
                />
                <input
                  type="text"
                  disabled={true}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-[10px] font-black text-slate-400 outline-none uppercase italic"
                  value={newPassenger.orgao || "-"}
                />
              </div>
            </div>

            {/* Telefone */}
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 mb-1.5 ml-1 block">
                Telefone
              </label>
              <div className="relative">
                <LuPhone
                  size={14}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"
                />
                <input
                  type="text"
                  maxLength={12}
                  placeholder="DD999999999"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold text-slate-700 outline-none focus:bg-white focus:border-slate-300"
                  value={newPassenger.telefone || ""}
                  onChange={(e) =>
                    setNewPassenger({
                      ...newPassenger,
                      telefone: e.target.value,
                    })
                  }
                />
              </div>
            </div>
          </div>
        </section>

        {/* Footer Actions */}
        <footer className="flex border-t border-slate-50">
          <button
            type="button"
            onClick={handleClose}
            className="flex-1 px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:bg-slate-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            disabled={isProcessing}
            type="submit"
            className="flex-1 px-6 py-5 text-[10px] font-black uppercase tracking-widest text-white bg-slate-900 hover:bg-slate-800 transition-colors"
          >
            Confirmar e Adicionar
          </button>
        </footer>
      </form>
    </div>
  );
}
