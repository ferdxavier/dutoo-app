import { useEffect, useRef, useState } from "react";
import { STATUS } from "react-joyride";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { TourGuide } from "../tourGuide/TourGuide";

import {
  LuBus,
  LuChevronRight,
  LuLayoutDashboard,
  LuLogOut,
  LuMenu,
  LuUser,
  LuWallet,
} from "react-icons/lu";
import logo from "../../assets/logo.png";

interface SubMenuItem {
  path: string;
  name: string;
  description: string;
}

interface MenuItem {
  path: string;
  name: string;
  description: string;
  icon: React.ElementType;
  subItems?: SubMenuItem[];
}

export const SidebarLayout = () => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { user, signOut } = useAuth();

  const [isCollapsed, setIsCollapsed] = useState(() => {
    const saved = localStorage.getItem(`${user?.cnpj}_sidebar_collapsed`);
    return saved !== null ? JSON.parse(saved) : true;
  });

  const location = useLocation();
  const timerRef = useRef<number | null>(null);
  const [openSubMenu, setOpenSubMenu] = useState<string | null>(null);

  // --- CONFIGURAÇÃO DO TOUR INTEGRADA ---
  const sidebarSteps = [
    {
      target: ".tour-painel-principal",
      content:
        "Este é o seu ponto de partida. Aqui você terá uma visão geral das suas operações.",
      placement: "right" as const,
      disableBeacon: true, // Remove o círculo pulsante, mostra o balão direto
    },
    {
      target: ".tour-solicitacoes",
      content:
        "Em Solicitações, você visualiza detalhes de viagens, pode digitalizar passageiros em lote e criar um novo manifesto.",
      placement: "right" as const,
    },
    {
      target: ".tour-financeiro",
      content:
        "Controle seus créditos, visualize movimentações e realize recargas para manter sua operação ativa.",
      placement: "right" as const,
    },
    {
      target: ".tour-minha-conta",
      content:
        "MUITO IMPORTANTE: Aqui você deve cadastrar suas placas e senha de acesso da ANTT, essas informções são essencial para o sistema.",
      placement: "right" as const,
    },
    {
      target: ".tour-consulta-antt",
      content:
        "Com tudo configurado, use este botão para buscar suas viagens oficiais na base da ANTT em tempo real.",
      placement: "bottom" as const,
    },
    {
      target: ".tour-seletor-veiculos",
      content:
        "Você pode filtrar a visualização por um veículo específico ou ver a frota toda de uma vez.",
      placement: "bottom" as const,
    },
    {
      target: ".tour-filtro-situacao",
      content: "Escolha a situação do seu manisfesto para consulta.",
      placement: "bottom" as const,
    },
    {
      target: ".tour-registros-por-consulta",
      content: "Aqui você define o núemro de registros por placa pesquisada",
      placement: "bottom" as const,
    },
    {
      target: ".tour-grid-cards",
      content:
        "Aqui aparecerão seus cards. Você pode baixar o PDF ou adicionar passageiros rapidamente.",
      // Mudamos para 'top' para garantir que ele fique acima da grid
      placement: "top" as const,
      // Aumentamos o offset para o balão não "colar" nos cards
      offset: 10,
    },
  ];
  const handleTourCallback = (data: any) => {
    // Adicionamos 'status' aqui para detectar o fim do tour
    const { target, type, action, status } = data;

    // 1. LÓGICA DE MOVIMENTAÇÃO (Durante o Tour)
    if (type === "step:after" || type === "target:active") {
      const targetClass = String(target?.className || "");

      // Foco no Menu: Expandir Sidebar
      if (
        targetClass.includes("tour-painel-principal") ||
        targetClass.includes("tour-solicitacoes") ||
        targetClass.includes("tour-financeiro") ||
        targetClass.includes("tour-minha-conta")
      ) {
        if (isCollapsed) setIsCollapsed(false);
        setOpenSubMenu(null);
      }

      // Foco no Conteúdo/Dashboard: Recolher Sidebar
      if (
        targetClass.includes("tour-consulta-antt") ||
        targetClass.includes("tour-seletor-veiculos") ||
        targetClass.includes("tour-grid-cards")
      ) {
        if (!isCollapsed) setIsCollapsed(true);
        setOpenSubMenu(null);

        if (targetClass.includes("tour-grid-cards")) {
          target?.scrollIntoView({
            behavior: "smooth",
            block: "center",
            inline: "nearest",
          });
        }
      }
    }

    // 2. LÓGICA DE LIMPEZA E DESTRAVAMENTO (Fim do Tour)
    // Verificamos se terminou (FINISHED), se foi pulado (SKIPPED) ou se a ação foi fechar/resetar
    const isFinished = [STATUS.FINISHED, STATUS.SKIPPED].includes(status);
    const isClosed = action === "close" || action === "reset";

    if (isFinished || isClosed) {
      // FORÇA O DESTRAVAMENTO DO SCROLL
      // O Joyride às vezes esquece de remover o overflow:hidden do body ou html
      document.body.style.overflow = "auto";
      document.documentElement.style.overflow = "auto";

      // Reset visual da Sidebar para o que estava salvo no LocalStorage
      setOpenSubMenu(null);
      const saved = localStorage.getItem(`${user?.cnpj}_sidebar_collapsed`);
      if (saved !== null) {
        setIsCollapsed(JSON.parse(saved));
      }
    }
  };

  const MENU_SOLI = [
    {
      path: "/details",
      name: "Detalhar",
      description: "Visualize e altere sua viagem",
    },
    {
      path: "/add-passenger",
      name: "Digitalizar",
      description: "Digitalize em lote sua viagem",
    },
  ];

  const menuItems: MenuItem[] = [
    {
      path: "/dashboard",
      name: "Painel principal",
      description: "Encontre seus manifesto pendentes e emitidos",
      icon: LuLayoutDashboard,
    },
    {
      path: "/trip",
      name: "Solicitações",
      description: "Sem descrição",
      icon: LuBus,
      subItems: [
        ...MENU_SOLI,
        ...(user?.cnpj === "09511944000106"
          ? [
              {
                path: "/simulate",
                name: "Simular rotas",
                description: "Calcule distância e roteiros",
              },
              {
                path: "/new",
                name: "Criar Solicitação",
                description: "Crie ou altere sua viagem",
              },
            ]
          : []),
      ],
    },
    {
      path: "#",
      name: "Financeiro",
      description: "Gestão de créditos e extratos",
      icon: LuWallet,
      subItems: [
        {
          path: "/credits",
          name: "Extrato Créditos",
          description: "Movimentações de Créditos",
        },
        {
          path: "/operational",
          name: "Extrato Uso",
          description: "Monitoramento de Operações",
        },
        {
          path: "/checkout",
          name: "Recarregar",
          description: "Recarregue seus créditos e continue usando",
        },
      ],
    },
    {
      path: "/profile",
      name: "Minha Conta",
      description: "Configurações e cadastro",
      icon: LuUser,
    },
  ];

  useEffect(() => {
    localStorage.setItem(
      `${user?.cnpj}_sidebar_collapsed`,
      JSON.stringify(isCollapsed),
    );
  }, [isCollapsed, user?.cnpj]);

  useEffect(() => {
    setIsMobileOpen(false);
  }, [location]);

  useEffect(() => {
    if (isMobileOpen || !isCollapsed) {
      resetTimer();
    }
    return () => clearTimer();
  }, [isMobileOpen, isCollapsed]);

  const resetTimer = () => {
    clearTimer();
    timerRef.current = window.setTimeout(() => {
      setIsMobileOpen(false);
    }, 8000);
  };

  const clearTimer = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  };

  const toggleSidebar = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    if (window.innerWidth < 1024) {
      setIsMobileOpen(!isMobileOpen);
    }
  };

  return (
    <div
      className="flex h-screen bg-[#f8fafc] overflow-hidden font-sans"
      onMouseMove={resetTimer}
      onClick={resetTimer}
    >
      <TourGuide
        steps={sidebarSteps}
        pageKey="dashboard"
        // @ts-ignore
        callback={handleTourCallback}
      />

      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-499 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-500 m-4 rounded-3xl bg-white border border-slate-200 shadow-xl 
          transition-all duration-500 ease-in-out flex flex-col shrink-0
          lg:relative lg:translate-x-0 lg:shadow-sm
          ${isMobileOpen ? "translate-x-0 w-64" : "-translate-x-[120%] lg:translate-x-0"}
          ${isCollapsed ? "lg:w-20" : "lg:w-64"}
        `}
      >
        <div className="h-20 flex items-center ml-5 mt-2 relative shrink-0">
          <div className="relative w-10 h-10 flex items-center justify-center">
            <div
              className={`absolute inset-0 flex items-center justify-center ${isCollapsed && !isMobileOpen ? "hidden" : "block"}`}
            >
              <img
                src={logo}
                alt="Logo Duto"
                className="h-full w-auto object-contain"
              />
            </div>
            <button
              onClick={toggleSidebar}
              className={`absolute inset-0 flex items-center justify-center rounded-xl transition-all duration-300 ${
                isCollapsed && !isMobileOpen
                  ? "opacity-100 scale-100 visible bg-slate-50 text-slate-400 hover:bg-green-50"
                  : "opacity-0 scale-50 invisible"
              }`}
            >
              <LuMenu size={20} />
            </button>
          </div>

          <span
            className={`flex items-center italic transition-all duration-300 ml-3 mt-1 ${isCollapsed && !isMobileOpen ? "opacity-0 w-0 ml-0 invisible" : "opacity-100 w-auto visible"}`}
          >
            <span className="font-black text-[20px] tracking-tighter uppercase px-2 border-y-2 border-slate-200 rounded-sm bg-linear-to-b from-slate-700 via-slate-400 to-slate-700 bg-clip-text text-transparent">
              DUTOO
            </span>
          </span>

          <button
            onClick={toggleSidebar}
            className={`absolute right-4 p-2.5 rounded-xl text-slate-300 hover:text-slate-600 hover:bg-slate-50 transition-all duration-300 ${isCollapsed && !isMobileOpen ? "opacity-0 scale-0 invisible" : "opacity-100 scale-100 visible"}`}
          >
            <LuChevronRight size={20} className="rotate-180" />
          </button>
        </div>

        <nav className="flex-1 mt-4 px-3 space-y-1 overflow-hidden overflow-y-auto scrollbar-hide">
          {menuItems.map((item) => {
            const hasSubItems = item.subItems && item.subItems.length > 0;
            const isSubMenuActive = item.subItems?.some((sub) =>
              location.pathname.startsWith(sub.path),
            );
            const isActive = location.pathname === item.path || isSubMenuActive;
            const isSubMenuOpen = openSubMenu === item.name;
            const collapsedMode = isCollapsed && !isMobileOpen;

            const tourClass = `tour-${item.name
              .toLowerCase()
              .normalize("NFD")
              .replace(/[\u0300-\u036f]/g, "")
              .replace(/\s+/g, "-")}`;

            return (
              <div key={item.name} className="flex flex-col">
                <Link
                  to={hasSubItems ? "#" : item.path}
                  onClick={(e) => {
                    if (hasSubItems) {
                      e.preventDefault();
                      setOpenSubMenu(isSubMenuOpen ? null : item.name);
                      if (collapsedMode) setIsCollapsed(false);
                    } else {
                      setIsMobileOpen(false);
                    }
                  }}
                  className={`flex items-center h-11 rounded-xl transition-all duration-300 relative group ${tourClass} ${
                    isActive
                      ? "bg-slate-900 text-white shadow-md shadow-slate-200"
                      : "text-slate-400 hover:bg-slate-50"
                  }`}
                >
                  <div
                    className={`w-12 h-full flex items-center pl-3 justify-center shrink-0 transition-all duration-500 ${collapsedMode ? "-translate-x-1" : "translate-x-0"}`}
                  >
                    <item.icon
                      size={18}
                      className={`${isActive ? "text-green-400" : "group-hover:text-slate-600"}`}
                    />
                  </div>

                  <span
                    className={`font-bold text-[12px] tracking-tight whitespace-nowrap transition-all duration-500 absolute left-12 ${collapsedMode ? "opacity-0 translate-x-4 pointer-events-none" : "opacity-100 translate-x-0"}`}
                  >
                    {item.name}
                  </span>

                  {hasSubItems && !collapsedMode && (
                    <LuChevronRight
                      size={12}
                      className={`absolute right-3 transition-transform duration-300 opacity-40 ${isSubMenuOpen ? "rotate-90 opacity-100" : ""}`}
                    />
                  )}

                  {isActive && collapsedMode && (
                    <div className="absolute left-0 w-1 h-5 bg-green-500 rounded-r-full" />
                  )}
                </Link>

                {hasSubItems && isSubMenuOpen && !collapsedMode && (
                  <div className="flex flex-col ml-6 mt-1 mb-2 border-l-2 border-slate-100 space-y-0.5 animate-in slide-in-from-top-1 duration-200">
                    {item.subItems?.map((sub) => {
                      const isSubActive = location.pathname.startsWith(
                        sub.path,
                      );
                      const subTourClass =
                        sub.name === "Digitalizar"
                          ? "tour-trip-digitalizar"
                          : "";

                      return (
                        <Link
                          key={sub.path}
                          to={sub.path}
                          onClick={() => {
                            setIsMobileOpen(false); // Mantém sua lógica original de fechar o menu mobile

                            // Verifica se o caminho do subitem termina com /simulate
                            if (sub.path.endsWith("/simulate")) {
                              setIsCollapsed(true); // Expande o menu lateral
                            }
                          }}
                          className={`flex items-center h-9 px-6 rounded-r-lg text-[11px] font-bold transition-all ${subTourClass} ${
                            isSubActive
                              ? "text-slate-900 bg-slate-50"
                              : "text-slate-400 hover:text-slate-600 hover:bg-slate-50/50"
                          }`}
                        >
                          <div
                            className={`w-1 h-1 rounded-full mr-3 transition-colors ${
                              isSubActive ? "bg-green-500" : "bg-slate-300"
                            }`}
                          />
                          {sub.name}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="p-2 border-t border-slate-50 mt-auto shrink-0">
          <button
            onClick={signOut}
            className="flex items-center h-14 w-full text-slate-400 hover:text-red-500 hover:bg-red-50/50 rounded-2xl transition-all relative overflow-hidden"
          >
            <div
              className={`w-18 h-full flex items-center justify-center shrink-0 transition-all duration-500 ${isCollapsed && !isMobileOpen ? "-translate-x-1.5" : "translate-x-0"}`}
            >
              <LuLogOut size={20} />
            </div>
            <span
              className={`font-bold text-xs uppercase tracking-widest absolute left-18 transition-all duration-500 ${isCollapsed && !isMobileOpen ? "opacity-0 translate-x-4" : "opacity-100 translate-x-0"}`}
            >
              Encerrar
            </span>
          </button>
        </div>
      </aside>

      <div
        className="flex-1 flex flex-col min-w-0"
        onClick={() => setIsMobileOpen(false)}
      >
        <header
          onClick={toggleSidebar}
          className="py-5 px-4 lg:px-6 flex items-center justify-between bg-transparent relative z-10"
        >
          <div className="flex items-center gap-4">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsMobileOpen(true);
              }}
              className="lg:hidden p-2 text-slate-500 bg-white rounded-xl border border-slate-200 shadow-sm"
            >
              <LuMenu size={20} />
            </button>
            <div className="flex flex-col justify-center">
              {(() => {
                let activePage = menuItems.find(
                  (m) => m.path === location.pathname,
                );
                if (!activePage) {
                  for (const item of menuItems) {
                    const sub = item.subItems?.find((s) =>
                      location.pathname.startsWith(s.path),
                    );
                    if (sub) {
                      activePage = sub as MenuItem;
                      break;
                    }
                  }
                }
                const displayData = {
                  name: activePage?.name || "Painel Principal",
                  description:
                    activePage?.description || "Busque por suas solicitações",
                };
                return (
                  <>
                    <h1 className="text-md lg:text-xl font-black text-slate-800 uppercase italic tracking-tighter leading-none">
                      {displayData.name}
                    </h1>
                    {displayData.description && (
                      <span className="text-[9px] lg:text-xs font-bold text-slate-400 italic tracking-wider mt-0.5">
                        {displayData.description}
                      </span>
                    )}
                  </>
                );
              })()}
            </div>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute right-4 lg:right-10 top-1/2 -translate-y-1/2"
          >
            <PopCreditsResume user={user} />
          </div>
        </header>

        <div className="border-t border-dashed border-gray-300 mx-4 lg:ml-6 lg:mr-10"></div>

        <main className="flex-1 overflow-y-auto px-2 lg:px-2 pb-10 pt-4 scroll-smooth">
          <div className="max-w-350">
            <Outlet context={{ isCollapsed, isMobileOpen }} />
          </div>
        </main>
      </div>
    </div>
  );
};

import { useOutletContext } from "react-router-dom";
import { PopCreditsResume } from "./components/PopCreditsResume";
type SidebarContextType = { isCollapsed: boolean; isMobileOpen: boolean };
export function useSidebarContext() {
  return useOutletContext<SidebarContextType>();
}
