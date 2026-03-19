import type { UserTourStatus } from "@dutoo/core";
import React from "react";
import JoyrideOriginal, { STATUS } from "react-joyride";
import { useAuth } from "../../contexts/AuthContext";
import GeneralServiceManager from "../../services/api/GeneralServiceManager";

const Joyride = JoyrideOriginal as any;

interface TourGuideProps {
  steps: any[];
  pageKey: keyof UserTourStatus;
  callback?: (data: any) => void;
}

export const TourGuide: React.FC<TourGuideProps> = ({
  steps,
  pageKey,
  callback,
}) => {
  const { user } = useAuth();

  if (!user || user.tourStatus?.[pageKey] === true) {
    return null;
  }

  const handleJoyrideCallback = async (data: any) => {
    const { status, action } = data;

    if (callback) {
      callback(data);
    }

    // Se o tour acabou, foi pulado ou fechado manualmente
    if (
      [STATUS.FINISHED, STATUS.SKIPPED].includes(status) ||
      action === "close"
    ) {
      // --- O PULO DO GATO ---
      // Removemos qualquer trava que o Joyride tenha colocado no body/html
      document.body.style.overflow = "auto";
      document.body.style.position = "static";
      document.documentElement.style.overflow = "auto";

      // Só salvamos no banco DEPOIS de destravar a tela
      if ([STATUS.FINISHED, STATUS.SKIPPED].includes(status)) {
        try {
          await GeneralServiceManager.completeTour(pageKey);
        } catch (error) {
          console.error("Erro ao salvar tour:", error);
        }
      }
    }
  };

  return (
    <Joyride
      steps={steps}
      callback={handleJoyrideCallback}
      continuous={true}
      showProgress={false} // DESATIVADO para remover o "(STEP X OF Y)" de dentro do botão
      showSkipButton={true}
      disableOverlayClose={true}
      disableCloseOnEsc={false}
      disableBeacon={true}
      spotlightClicks={false}
      disableScrollParentFix={true}
      disableScrolling={false}
      scrollOffset={100}
      locale={{
        back: "Voltar",
        close: "Fechar",
        last: "Finalizar",
        next: "Próximo", // Agora aparecerá apenas "PRÓXIMO"
        skip: "Não ver mais",
      }}
      styles={{
        options: {
          primaryColor: "#16a34a",
          zIndex: 10000,
          backgroundColor: "#ffffff",
          textColor: "#334155",
          arrowColor: "#ffffff",
        },
        tooltip: {
          borderRadius: "12px",
          padding: "15px",
        },
        tooltipContent: {
          padding: "10px 0",
          fontSize: "13px",
          fontWeight: "500",
        },
        buttonNext: {
          borderRadius: "8px",
          fontSize: "11px",
          fontWeight: "900",
          textTransform: "uppercase",
          padding: "8px 18px", // Aumentado levemente para melhor clique
          minWidth: "100px", // Garante um tamanho consistente
        },
        buttonBack: {
          fontSize: "11px",
          fontWeight: "bold",
          color: "#94a3b8",
          marginRight: "10px",
        },
        buttonSkip: {
          color: "#94a3b8",
          fontSize: "10px",
          textDecoration: "underline",
        },
      }}
    />
  );
};
