import {
  cabecalhoCsrf,
  conferirSessao,
  mensagemDeErro,
  type NivelAcesso,
} from "../../compartilhado/servicos/autenticacaoService";

export type SituacaoUsuario = "ATIVO" | "BLOQUEADO" | "INATIVO";

export type AcaoConta =
  "bloquear" | "desbloquear" | "desativar" | "reativar" | "zerar-segundo-fator";

export interface CargoApi {
  id: number;
  nome: string;
}

export interface SetorApi {
  id: number;
  nome: string;
}

export interface UsuarioApi {
  id: number;
  nome: string;
  email: string | null;
  nomeUsuario: string | null;
  nivelAcesso: NivelAcesso;
  cargo: CargoApi | null;
  setores: SetorApi[];
  situacao: SituacaoUsuario;
  senhaProvisoria: boolean;
  segundoFatorConfigurado: boolean;
  dataCriacao: string;
}

export interface DadosUsuario {
  nome: string;
  email: string;
  nomeUsuario: string;
  nivelAcesso: NivelAcesso;
  cargo: number | null;
  setores: number[];
  senha?: string;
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

export async function listarCargos(): Promise<CargoApi[]> {
  const resposta = await fetch("/api/usuarios/cargos", {
    headers: { Accept: "application/json" },
  });

  conferirSessao(resposta);

  if (!resposta.ok) {
    throw new Error(await mensagemDeErro(resposta));
  }

  return (await resposta.json()) as CargoApi[];
}

export async function listarSetores(): Promise<SetorApi[]> {
  const resposta = await fetch("/api/usuarios/setores", {
    headers: { Accept: "application/json" },
  });

  conferirSessao(resposta);

  if (!resposta.ok) {
    throw new Error(await mensagemDeErro(resposta));
  }

  return (await resposta.json()) as SetorApi[];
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

export async function redefinirSenha(
  id: number,
  senha: string,
): Promise<UsuarioApi> {
  const resposta = await fetch(`/api/usuarios/${id}/redefinir-senha`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...cabecalhoCsrf(),
    },
    body: JSON.stringify({ senha }),
  });

  return lerUsuario(resposta);
}
