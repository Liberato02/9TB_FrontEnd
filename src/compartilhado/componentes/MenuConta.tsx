import { useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import {
  CircleUserRound,
  KeyRound,
  LogOut,
  UserRound,
  Users,
} from "lucide-react";

import { nomesNivel } from "../../administracao/rotulos";
import { usePainelFlutuante } from "../hooks/usePainelFlutuante";
import { useSessao } from "../sessao/contextoSessao";
import JanelaAlterarSenha from "./JanelaAlterarSenha";
import JanelaMinhaConta from "./JanelaMinhaConta";

type JanelaAberta = "conta" | "senha" | null;

const classeItem =
  "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors hover:bg-superficie-suave disabled:opacity-60";

function MenuConta() {
  const { usuario, sair } = useSessao();
  const { aberto, referencia, alternar, fechar } = usePainelFlutuante();
  const [janela, setJanela] = useState<JanelaAberta>(null);
  const [saindo, setSaindo] = useState(false);

  if (!usuario) {
    return null;
  }

  function abrir(qual: JanelaAberta) {
    fechar();
    setJanela(qual);
  }

  async function aoSair() {
    setSaindo(true);

    try {
      await sair();
    } finally {
      setSaindo(false);
    }
  }

  return (
    <div ref={referencia} className="relative">
      <button
        type="button"
        onClick={alternar}
        aria-label="Minha conta"
        title="Minha conta"
        aria-expanded={aberto}
        aria-controls="menu-conta"
        className="flex h-10 w-10 items-center justify-center rounded-lg border border-borda-forte bg-superficie-suave text-texto transition-colors hover:bg-destaque-suave"
      >
        <CircleUserRound size={18} />
      </button>

      {aberto && (
        <div
          id="menu-conta"
          className="absolute right-0 top-12 z-20 w-64 rounded-xl border border-borda bg-superficie p-2 text-texto shadow-xl"
        >
          <div className="border-b border-borda px-3 pt-2 pb-3">
            <p className="truncate text-sm font-semibold">{usuario.nome}</p>

            <p className="mt-0.5 text-xs text-texto-secundario">
              {nomesNivel[usuario.nivelAcesso]}
            </p>
          </div>

          <div className="mt-2 flex flex-col">
            <button
              type="button"
              onClick={() => abrir("conta")}
              className={classeItem}
            >
              <UserRound size={17} />
              Minha conta
            </button>

            <button
              type="button"
              onClick={() => abrir("senha")}
              className={classeItem}
            >
              <KeyRound size={17} />
              Alterar senha
            </button>

            {usuario.nivelAcesso === "SUPERADMINISTRADOR" && (
              <Link to="/usuarios" onClick={fechar} className={classeItem}>
                <Users size={17} />
                Gestão de usuários
              </Link>
            )}

            <button
              type="button"
              onClick={() => void aoSair()}
              disabled={saindo}
              className={`${classeItem} text-erro`}
            >
              <LogOut size={17} />
              Sair
            </button>
          </div>
        </div>
      )}

      {janela === "conta" &&
        createPortal(
          <JanelaMinhaConta aoFechar={() => setJanela(null)} />,
          document.body,
        )}

      {janela === "senha" &&
        createPortal(
          <JanelaAlterarSenha aoFechar={() => setJanela(null)} />,
          document.body,
        )}
    </div>
  );
}

export default MenuConta;
