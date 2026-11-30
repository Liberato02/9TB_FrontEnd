import { ShieldCheck, Users } from "lucide-react";

import type { NavegacaoAutomacao } from "../compartilhado/tipos/NavegacaoAutomacao";

export const navegacaoAdministracao: NavegacaoAutomacao = {
  nome: "Administração",
  icone: ShieldCheck,
  menu: [
    {
      nome: "Usuários",
      icone: Users,
      caminho: "/usuarios",
    },
  ],
  paginas: [
    {
      caminho: "/usuarios",
      titulo: "Usuários",
      descricao: "Pessoas com acesso à ÁRIA, seus níveis de acesso e situação.",
    },
  ],
};
