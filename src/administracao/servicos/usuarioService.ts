import {
  cabecalhoCsrf,
  conferirSessao,
  type NivelAcesso,
} from "../../compartilhado/servicos/autenticacaoService";

export type SituacaoUsuario = "ATIVO" | "BLOQUEADO" | "INATIVO";

export type AcaoConta = "bloquear" | "desbloquear" | "desativar" | "reativar";

export interface UsuarioApi {
  id: number;
  nome: string;
  email: string | null;
  nomeUsuario: string | null;
  nivelAcesso: NivelAcesso;
  situacao: SituacaoUsuario;
  dataCriacao: string;
}

export interface DadosUsuario {
  nome: string;
  email: string;
  nomeUsuario: string;
  nivelAcesso: NivelAcesso;
  senha?: string;
}

async function mensagemDeErro(resposta: Response): Promise<string> {
  try {
    const corpo = (await resposta.json()) as { erro?: string };

    return corpo.erro ?? `Erro inesperado (HTTP ${resposta.status}).`;
  } catch {
    return `Erro inesperado (HTTP ${resposta.status}).`;
  }
}

async function lerUsuario(resposta: Response): Promise<UsuarioApi> {
  conferirSessao(resposta);

  if (!resposta.ok) {
    throw new Error(await mensagemDeErro(resposta));
  }

  return (await resposta.json()) as UsuarioApi;
}

export async function listarUsuarios(): Promise<UsuarioApi[]> {
  const resposta = await fetch("/api/usuarios", {
    headers: { Accept: "application/json" },
  });

  conferirSessao(resposta);

  if (!resposta.ok) {
    throw new Error(await mensagemDeErro(resposta));
  }

  return (await resposta.json()) as UsuarioApi[];
}

export async function salvarUsuario(
  dados: DadosUsuario,
  id?: number,
): Promise<UsuarioApi> {
  const resposta = await fetch(id ? `/api/usuarios/${id}` : "/api/usuarios", {
    method: id ? "PUT" : "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...cabecalhoCsrf(),
    },
    body: JSON.stringify(dados),
  });

  return lerUsuario(resposta);
}

export async function alterarSituacao(
  id: number,
  acao: AcaoConta,
): Promise<UsuarioApi> {
  const resposta = await fetch(`/api/usuarios/${id}/${acao}`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      ...cabecalhoCsrf(),
    },
  });

  return lerUsuario(resposta);
}
