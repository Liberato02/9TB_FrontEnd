import { useState, type FormEvent } from "react";

import Janela from "../../administracao/componentes/Janela";
import {
  alterarSenha,
  conferirNovaSenha,
} from "../servicos/autenticacaoService";

const classeCampo =
  "mt-1 w-full rounded-lg border border-borda bg-superficie px-3 py-2.5 text-sm outline-none placeholder:text-texto-suave focus:border-destaque";

const classeBotao =
  "rounded-lg border border-borda px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-superficie-suave";

function JanelaAlterarSenha({ aoFechar }: { aoFechar: () => void }) {
  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [repetida, setRepetida] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [concluido, setConcluido] = useState(false);

  async function aoEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    const problema = conferirNovaSenha(novaSenha, repetida);

    if (problema) {
      setErro(problema);
      return;
    }

    setErro(null);
    setSalvando(true);

    try {
      await alterarSenha(senhaAtual, novaSenha);
      setConcluido(true);
    } catch (falha) {
      setErro(
        falha instanceof Error ? falha.message : "Não foi possível salvar.",
      );
    } finally {
      setSalvando(false);
    }
  }

  if (concluido) {
    return (
      <Janela titulo="Alterar senha" aoFechar={aoFechar}>
        <p
          role="status"
          className="rounded-lg bg-sucesso-suave px-3 py-2 text-sm text-sucesso"
        >
          Sua senha foi alterada.
        </p>

        <div className="mt-6 flex justify-end">
          <button type="button" onClick={aoFechar} className={classeBotao}>
            Fechar
          </button>
        </div>
      </Janela>
    );
  }

  return (
    <Janela titulo="Alterar senha" aoFechar={aoFechar}>
      <form onSubmit={aoEnviar} className="space-y-4">
        <label className="block text-sm font-medium">
          Senha atual
          <input
            type="password"
            required
            autoFocus
            autoComplete="current-password"
            value={senhaAtual}
            onChange={(evento) => setSenhaAtual(evento.target.value)}
            className={classeCampo}
          />
        </label>

        <label className="block text-sm font-medium">
          Nova senha
          <input
            type="password"
            required
            autoComplete="new-password"
            value={novaSenha}
            onChange={(evento) => setNovaSenha(evento.target.value)}
            className={classeCampo}
          />
          <span className="mt-1 block text-xs font-normal text-texto-secundario">
            De 12 a 72 caracteres.
          </span>
        </label>

        <label className="block text-sm font-medium">
          Repita a nova senha
          <input
            type="password"
            required
            autoComplete="new-password"
            value={repetida}
            onChange={(evento) => setRepetida(evento.target.value)}
            className={classeCampo}
          />
        </label>

        {erro && (
          <p
            role="alert"
            className="rounded-lg bg-erro-suave px-3 py-2 text-sm text-erro"
          >
            {erro}
          </p>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={aoFechar} className={classeBotao}>
            Cancelar
          </button>

          <button
            type="submit"
            disabled={salvando}
            className="rounded-lg bg-coral px-5 py-2.5 text-sm font-semibold text-noite transition-colors hover:bg-coral-forte disabled:opacity-60"
          >
            {salvando ? "Salvando..." : "Salvar"}
          </button>
        </div>
      </form>
    </Janela>
  );
}

export default JanelaAlterarSenha;
