export type NivelAcesso =
  "SUPERADMINISTRADOR" | "ADMINISTRADOR" | "FUNCIONARIO";

export interface UsuarioConectado {
  id: number;
  nome: string;
  email: string | null;
  nomeUsuario: string | null;
  nivelAcesso: NivelAcesso;
  senhaProvisoria: boolean;
  segundoFatorConfigurado: boolean;
  segundoFatorConfirmado: boolean;
}

export interface ConfiguracaoSegundoFator {
  chave: string;
  endereco: string;
}

export class ErroCredenciais extends Error {
  constructor(mensagem = "Usuário ou senha incorretos.") {
    super(mensagem);
    this.name = "ErroCredenciais";
  }
}

export class ErroContaSemAcesso extends Error {
  constructor() {
    super("Sua conta está sem acesso. Procure o superadministrador.");
    this.name = "ErroContaSemAcesso";
  }
}

const nomeCookieCsrf = "XSRF-TOKEN=";

export const eventoSessaoEncerrada = "aria:sessao-encerrada";

export function conferirSessao(resposta: Response): void {
  if (resposta.status === 401) {
    window.dispatchEvent(new Event(eventoSessaoEncerrada));
  }
}

function lerTokenCsrf(): string | null {
  const item = document.cookie
    .split("; ")
    .find((parte) => parte.startsWith(nomeCookieCsrf));

  return item ? decodeURIComponent(item.slice(nomeCookieCsrf.length)) : null;
}

export function cabecalhoCsrf(): Record<string, string> {
  const token = lerTokenCsrf();

  return token ? { "X-XSRF-TOKEN": token } : {};
}

export async function mensagemDeErro(resposta: Response): Promise<string> {
  try {
    const corpo = (await resposta.json()) as { erro?: string };

    return corpo.erro ?? `Erro inesperado (HTTP ${resposta.status}).`;
  } catch {
    return `Erro inesperado (HTTP ${resposta.status}).`;
  }
}

export function conferirNovaSenha(
  senha: string,
  repetida: string,
): string | null {
  if (senha.length < 12 || new TextEncoder().encode(senha).length > 72) {
    return "A senha precisa ter de 12 a 72 caracteres.";
  }

  if (senha !== repetida) {
    return "As duas senhas não são iguais.";
  }

  return null;
}

async function enviarJson(endereco: string, dados: object): Promise<void> {
  const resposta = await fetch(endereco, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...cabecalhoCsrf(),
    },
    body: JSON.stringify(dados),
  });

  conferirSessao(resposta);

  if (!resposta.ok) {
    throw new Error(await mensagemDeErro(resposta));
  }
}

export function trocarSenhaProvisoria(senha: string): Promise<void> {
  return enviarJson("/api/auth/senha-provisoria", { senha });
}

export function alterarSenha(
  senhaAtual: string,
  novaSenha: string,
): Promise<void> {
  return enviarJson("/api/auth/alterar-senha", { senhaAtual, novaSenha });
}

export async function configurarSegundoFator(): Promise<ConfiguracaoSegundoFator> {
  const resposta = await fetch("/api/auth/segundo-fator/configurar", {
    method: "POST",
    headers: {
      Accept: "application/json",
      ...cabecalhoCsrf(),
    },
  });

  conferirSessao(resposta);

  if (!resposta.ok) {
    throw new Error(await mensagemDeErro(resposta));
  }

  return (await resposta.json()) as ConfiguracaoSegundoFator;
}

export function confirmarSegundoFator(
  codigo: string,
  lembrar: boolean,
): Promise<void> {
  return enviarJson("/api/auth/segundo-fator/confirmar", { codigo, lembrar });
}

export async function buscarUsuarioConectado(): Promise<UsuarioConectado | null> {
  const resposta = await fetch("/api/auth/eu", {
    headers: { Accept: "application/json" },
  });

  if (resposta.status === 401) {
    return null;
  }

  if (!resposta.ok) {
    throw new Error(`Erro ao consultar a sessão. HTTP ${resposta.status}`);
  }

  return (await resposta.json()) as UsuarioConectado;
}

export async function entrar(
  identificador: string,
  senha: string,
): Promise<UsuarioConectado> {
  if (!lerTokenCsrf()) {
    await buscarUsuarioConectado();
  }

  const resposta = await fetch("/api/auth/entrar", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      ...cabecalhoCsrf(),
    },
    body: new URLSearchParams({ identificador, senha }),
  });

  if (resposta.status === 401) {
    const corpo = (await resposta.json().catch(() => null)) as {
      erro?: string;
    } | null;
    throw new ErroCredenciais(corpo?.erro);
  }

  if (resposta.status === 423) {
    throw new ErroContaSemAcesso();
  }

  if (!resposta.ok) {
    throw new Error(`Erro ao entrar. HTTP ${resposta.status}`);
  }

  const usuario = await buscarUsuarioConectado();

  if (!usuario) {
    throw new ErroCredenciais();
  }

  return usuario;
}

export async function sair(): Promise<void> {
  await fetch("/api/auth/sair", {
    method: "POST",
    headers: cabecalhoCsrf(),
  });
}
