import type { NivelAcesso } from "../compartilhado/servicos/autenticacaoService";
import type { SituacaoUsuario } from "./servicos/usuarioService";

export const nomesNivel: Record<NivelAcesso, string> = {
  SUPERADMINISTRADOR: "Superadministrador",
  ADMINISTRADOR: "Administrador",
  FUNCIONARIO: "Funcionário",
};

export const nomesSituacao: Record<SituacaoUsuario, string> = {
  ATIVO: "Ativo",
  BLOQUEADO: "Bloqueado",
  INATIVO: "Inativo",
};
