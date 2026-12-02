import { useState, type FormEvent } from "react";

import { conferirNovaSenha } from "../../compartilhado/servicos/autenticacaoService";
import { redefinirSenha, type UsuarioApi } from "../servicos/usuarioService";
import Janela from "./Janela";

type RedefinirSenhaProps = {
  usuario: UsuarioApi;
  aoFechar: () => void;
  aoSalvar: (usuario: UsuarioApi) => void;
};

function RedefinirSenha({ usuario, aoFechar, aoSalvar }: RedefinirSenhaProps) {
  const [senha, setSenha] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function aoEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    const problema = conferirNovaSenha(senha, senha);

    if (problema) {
      setErro(problema);
      return;
    }

    setErro(null);
    setSalvando(true);

    try {
      aoSalvar(await redefinirSenha(usuario.id, senha));
    } catch (falha) {
      setErro(
        falha instanceof Error ? falha.message : "Não foi possível salvar.",
      );
      setSalvando(false);
    }
  }

  return (
    <Janela titulo="Redefinir senha" aoFechar={aoFechar}>
      <form onSubmit={aoEnviar} className="space-y-4">
        <p className="text-sm leading-6 text-texto-secundario">
          {usuario.nome} recebe uma senha provisória e cria a própria senha na
          próxima entrada. Se estiver usando a ÁRIA agora, continua conectado
          até sair.
        </p>

        <label className="block text-sm font-medium">
          Nova senha provisória
          <input
            type="password"
            required
            autoFocus
            autoComplete="new-password"
            value={senha}
            onChange={(evento) => setSenha(evento.target.value)}
            className="mt-1 w-full rounded-lg border border-borda bg-superficie px-3 py-2.5 text-sm outline-none placeholder:text-texto-suave focus:border-destaque"
          />
          <span className="mt-1 block text-xs font-normal text-texto-secundario">
            De 12 a 72 caracteres. Entregue a senha à pessoa sem usar e-mail ou
            mensagem.
          </span>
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
          <button
            type="button"
            onClick={aoFechar}
            className="rounded-lg border border-borda px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-superficie-suave"
          >
            Cancelar
          </button>

          <button
            type="submit"
            disabled={salvando}
            className="rounded-lg bg-coral px-5 py-2.5 text-sm font-semibold text-noite transition-colors hover:bg-coral-forte disabled:opacity-60"
          >
            {salvando ? "Salvando..." : "Redefinir"}
          </button>
        </div>
      </form>
    </Janela>
  );
}

export default RedefinirSenha;
