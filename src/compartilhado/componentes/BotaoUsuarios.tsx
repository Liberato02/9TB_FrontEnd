import { Users } from "lucide-react";
import { Link } from "react-router-dom";

import { useSessao } from "../sessao/contextoSessao";

function BotaoUsuarios() {
  const { usuario } = useSessao();

  if (usuario?.nivelAcesso !== "SUPERADMINISTRADOR") {
    return null;
  }

  return (
    <Link
      to="/usuarios"
      aria-label="Gestão de usuários"
      title="Gestão de usuários"
      className="flex h-10 w-10 items-center justify-center rounded-lg border border-borda-forte bg-superficie-suave text-texto transition-colors hover:bg-destaque-suave"
    >
      <Users size={18} />
    </Link>
  );
}

export default BotaoUsuarios;
