import { useCallback, useEffect, useRef, useState } from "react";

import Janela from "../../administracao/componentes/Janela";
import {
  buscarUsuarioConectado,
  eventoSessaoEncerrada,
} from "../servicos/autenticacaoService";
import { useSessao } from "./contextoSessao";

const limite = 2 * 60 * 60 * 1000;
const aviso = 60 * 1000;
const intervaloGravacao = 5 * 1000;
const intervaloSinal = 60 * 1000;
const chave = "aria:ultima-atividade";
const eventos = [
  "mousemove",
  "mousedown",
  "keydown",
  "wheel",
  "scroll",
  "touchstart",
] as const;

function gravar(momento: number) {
  try {
    localStorage.setItem(chave, String(momento));
  } catch {
    return;
  }
}

function ler(reserva: number): number {
  try {
    const valor = Number(localStorage.getItem(chave));
    return Number.isFinite(valor) && valor > 0 ? valor : reserva;
  } catch {
    return reserva;
  }
}

function VigiaInatividade() {
  const { sairPorInatividade } = useSessao();
  const [avisando, setAvisando] = useState(false);
  const ultimaAtividade = useRef(0);
  const ultimoSinal = useRef(0);
  const avisandoRef = useRef(false);
  const encerrando = useRef(false);

  const registrar = useCallback((forcar: boolean) => {
    const agora = Date.now();

    if (forcar || agora - ultimaAtividade.current >= intervaloGravacao) {
      ultimaAtividade.current = agora;
      gravar(agora);
    }

    if (forcar || agora - ultimoSinal.current >= intervaloSinal) {
      ultimoSinal.current = agora;
      buscarUsuarioConectado()
        .then((usuario) => {
          if (!usuario) {
            window.dispatchEvent(new Event(eventoSessaoEncerrada));
          }
        })
        .catch(() => undefined);
    }
  }, []);

  useEffect(() => {
    const agora = Date.now();
    ultimaAtividade.current = agora;
    ultimoSinal.current = agora;
    gravar(agora);

    function aoAgir() {
      if (!avisandoRef.current) {
        registrar(false);
      }
    }

    for (const evento of eventos) {
      window.addEventListener(evento, aoAgir, { passive: true, capture: true });
    }

    const relogio = window.setInterval(() => {
      const parado = Date.now() - ler(ultimaAtividade.current);

      if (parado >= limite) {
        if (!encerrando.current) {
          encerrando.current = true;
          void sairPorInatividade();
        }
        return;
      }

      const deveAvisar = parado >= limite - aviso;

      if (deveAvisar !== avisandoRef.current) {
        avisandoRef.current = deveAvisar;
        setAvisando(deveAvisar);
      }
    }, 1000);

    return () => {
      window.clearInterval(relogio);

      for (const evento of eventos) {
        window.removeEventListener(evento, aoAgir, { capture: true });
      }
    };
  }, [registrar, sairPorInatividade]);

  const continuar = useCallback(() => {
    avisandoRef.current = false;
    setAvisando(false);
    registrar(true);
  }, [registrar]);

  if (!avisando) {
    return null;
  }

  return (
    <Janela titulo="Falta de uso" aoFechar={continuar}>
      <p role="alert" className="text-sm text-texto">
        Você será desconectado em 1 minuto.
      </p>

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={continuar}
          className="rounded-lg bg-coral px-5 py-2.5 text-sm font-semibold text-noite transition-colors hover:bg-coral-forte"
        >
          Continuar conectado
        </button>
      </div>
    </Janela>
  );
}

export default VigiaInatividade;
