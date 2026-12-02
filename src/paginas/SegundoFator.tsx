import { useEffect, useRef, useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

import SimboloAria from "../compartilhado/componentes/SimboloAria";
import {
  configurarSegundoFator,
  confirmarSegundoFator,
  type ConfiguracaoSegundoFator,
} from "../compartilhado/servicos/autenticacaoService";
import { useSessao } from "../compartilhado/sessao/contextoSessao";

const classeCampo =
  "h-12 w-full rounded-lg border border-transparent bg-white px-4 py-3 text-center text-lg tracking-[0.4em] text-noite outline-none transition-colors duration-200 placeholder:tracking-normal placeholder:text-sm placeholder:text-slate-500 focus:border-coral focus:ring-2 focus:ring-coral/30";

function SegundoFator() {
  const { usuario, carregando, concluirSegundoFator, sair } = useSessao();
  const [configuracao, setConfiguracao] =
    useState<ConfiguracaoSegundoFator | null>(null);
  const [codigo, setCodigo] = useState("");
  const [lembrar, setLembrar] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const pedido = useRef<Promise<ConfiguracaoSegundoFator> | null>(null);

  const precisaConfigurar = Boolean(
    usuario &&
    !usuario.senhaProvisoria &&
    !usuario.segundoFatorConfirmado &&
    !usuario.segundoFatorConfigurado,
  );

  useEffect(() => {
    if (!precisaConfigurar) {
      return;
    }

    let ativo = true;

    pedido.current ??= configurarSegundoFator();
    pedido.current
      .then((resultado) => {
        if (ativo) {
          setConfiguracao(resultado);
        }
      })
      .catch((falha: unknown) => {
        if (ativo) {
          setErro(
            falha instanceof Error
              ? falha.message
              : "Não foi possível gerar o QR code.",
          );
        }
      });

    return () => {
      ativo = false;
    };
  }, [precisaConfigurar]);

  if (carregando) {
    return <div className="min-h-screen bg-noite" />;
  }

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  if (usuario.senhaProvisoria) {
    return <Navigate to="/criar-senha" replace />;
  }

  if (usuario.segundoFatorConfirmado) {
    return <Navigate to="/" replace />;
  }

  const configurar = !usuario.segundoFatorConfigurado;

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    if (!/^\d{6}$/.test(codigo)) {
      setErro("Digite os 6 números do código.");
      return;
    }

    setErro(null);
    setEnviando(true);

    try {
      await confirmarSegundoFator(codigo, !configurar && lembrar);
      concluirSegundoFator();
    } catch (falha) {
      setErro(
        falha instanceof Error
          ? falha.message
          : "Não foi possível conferir o código. Tente novamente.",
      );
      setCodigo("");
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
              {configurar ? "Proteja sua conta" : "Verificação em duas etapas"}
            </h1>

            <p className="mt-2 text-sm text-texto-secundario">
              {configurar
                ? "Abra o Google Authenticator no celular, toque em + e aponte a câmera para o código abaixo."
                : "Digite o código de 6 números que aparece no Google Authenticator."}
            </p>
          </header>

          <form onSubmit={enviar} className="mt-8 space-y-5">
            {configurar && (
              <div className="text-center">
                <div className="mx-auto flex size-[200px] items-center justify-center rounded-xl bg-white p-3">
                  {configuracao ? (
                    <QRCodeSVG
                      value={configuracao.endereco}
                      size={176}
                      title="QR code para o Google Authenticator"
                    />
                  ) : (
                    <span className="text-sm text-slate-500">
                      Gerando QR code...
                    </span>
                  )}
                </div>

                {configuracao && (
                  <p className="mt-4 text-xs text-texto-secundario">
                    Não conseguiu usar a câmera? No aplicativo, escolha digitar
                    a chave e use:
                    <span className="mt-2 block font-mono text-sm break-all text-white select-all">
                      {configuracao.chave.match(/.{1,4}/g)?.join(" ")}
                    </span>
                  </p>
                )}
              </div>
            )}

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
                htmlFor="codigo"
                className="mb-2 block text-sm font-medium text-white"
              >
                Código de 6 números
              </label>

              <input
                id="codigo"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                autoFocus={!configurar}
                required
                maxLength={6}
                placeholder="000000"
                value={codigo}
                onChange={(evento) =>
                  setCodigo(evento.target.value.replace(/\D/g, "").slice(0, 6))
                }
                className={classeCampo}
              />
            </div>

            {!configurar && (
              <label className="flex items-center gap-3 text-sm text-texto">
                <input
                  type="checkbox"
                  checked={lembrar}
                  onChange={(evento) => setLembrar(evento.target.checked)}
                  className="size-4 accent-coral"
                />
                Lembrar este computador por 7 dias
              </label>
            )}

            <button
              type="submit"
              disabled={enviando || (configurar && !configuracao)}
              className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-coral text-base font-semibold text-noite transition-colors duration-200 hover:bg-coral-forte disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-coral"
            >
              {configurar ? "Confirmar" : "Entrar"}
              <ArrowRight size={19} />
            </button>

            <button
              type="button"
              onClick={() => void sair()}
              className="w-full text-center text-sm text-texto-secundario transition-colors hover:text-white"
            >
              {configurar ? "Sair" : "Voltar"}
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

export default SegundoFator;
