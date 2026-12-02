import { useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import SimboloAria from "../compartilhado/componentes/SimboloAria";
import {
  conferirNovaSenha,
  trocarSenhaProvisoria,
} from "../compartilhado/servicos/autenticacaoService";
import { useSessao } from "../compartilhado/sessao/contextoSessao";

const classeCampo =
  "h-12 w-full rounded-lg border border-transparent bg-white px-4 py-3 text-sm text-noite outline-none transition-colors duration-200 placeholder:text-slate-500 focus:border-coral focus:ring-2 focus:ring-coral/30";

function CriarSenha() {
  const { usuario, carregando, concluirTrocaSenha, sair } = useSessao();
  const [senha, setSenha] = useState("");
  const [repetida, setRepetida] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  if (carregando) {
    return <div className="min-h-screen bg-noite" />;
  }

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  if (!usuario.senhaProvisoria) {
    return <Navigate to="/" replace />;
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    const problema = conferirNovaSenha(senha, repetida);

    if (problema) {
      setErro(problema);
      return;
    }

    setErro(null);
    setEnviando(true);

    try {
      await trocarSenhaProvisoria(senha);
      concluirTrocaSenha();
    } catch (falha) {
      setErro(
        falha instanceof Error
          ? falha.message
          : "Não foi possível trocar a senha. Tente novamente.",
      );
      setEnviando(false);
    }
  }

  return (
    <div
      data-tema="escuro"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-noite px-4 py-12 text-texto"
    >
      <main className="animacao-entrada relative z-10 w-full max-w-[440px]">
        <section className="rounded-2xl border border-borda-forte bg-superficie/95 px-6 pt-9 pb-9 shadow-2xl shadow-black/40 sm:px-10">
          <div className="flex justify-center">
            <SimboloAria rotulo="ÁRIA" className="h-20 w-auto" />
          </div>

          <header className="mt-6 text-center">
            <h1 className="font-titulo text-4xl font-bold text-white">
              Crie sua senha
            </h1>

            <p className="mt-2 text-sm text-texto-secundario">
              Olá, {usuario.nome.split(" ")[0]}.
            </p>
          </header>

          <form onSubmit={enviar} className="mt-8 space-y-5">
            <p
              role="status"
              className="rounded-lg border border-borda-forte bg-superficie-suave px-4 py-3 text-sm text-texto"
            >
              Sua senha é provisória e precisa ser trocada.
            </p>

            {erro && (
              <p
                role="alert"
                className="rounded-lg border border-erro/40 bg-erro-suave px-4 py-3 text-sm text-erro"
              >
                {erro}
              </p>
            )}

            <div>
              <label
                htmlFor="nova-senha"
                className="mb-2 block text-sm font-medium text-white"
              >
                Nova senha
              </label>

              <input
                id="nova-senha"
                type="password"
                autoComplete="new-password"
                autoFocus
                required
                value={senha}
                onChange={(evento) => setSenha(evento.target.value)}
                className={classeCampo}
              />

              <p className="mt-2 text-xs text-texto-secundario">
                De 12 a 72 caracteres.
              </p>
            </div>

            <div>
              <label
                htmlFor="repetir-senha"
                className="mb-2 block text-sm font-medium text-white"
              >
                Repita a nova senha
              </label>

              <input
                id="repetir-senha"
                type="password"
                autoComplete="new-password"
                required
                value={repetida}
                onChange={(evento) => setRepetida(evento.target.value)}
                className={classeCampo}
              />
            </div>

            <button
              type="submit"
              disabled={enviando}
              className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-coral text-base font-semibold text-noite transition-colors duration-200 hover:bg-coral-forte disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-coral"
            >
              Salvar e entrar
              <ArrowRight size={19} />
            </button>

            <button
              type="button"
              onClick={() => void sair()}
              className="w-full text-center text-sm text-texto-secundario transition-colors hover:text-white"
            >
              Sair
            </button>
          </form>
        </section>

        <footer className="mt-7 text-center text-xs text-texto-secundario">
          9º Tabelionato de Protesto de São Paulo
        </footer>
      </main>
    </div>
  );
}

export default CriarSenha;
