import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  buscarUsuarioConectado,
  entrar as entrarApi,
  eventoSessaoEncerrada,
  sair as sairApi,
  type UsuarioConectado,
} from "../servicos/autenticacaoService";
import { ContextoSessao } from "./contextoSessao";

function ProvedorSessao({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioConectado | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [sessaoEncerrada, setSessaoEncerrada] = useState(false);
  const [inatividade, setInatividade] = useState(false);

  useEffect(() => {
    let ativo = true;

    buscarUsuarioConectado()
      .catch(() => null)
      .then((resultado) => {
        if (ativo) {
          setUsuario(resultado);
          setCarregando(false);
        }
      });

    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    function aoEncerrar() {
      setSessaoEncerrada(true);
      setUsuario(null);
    }

    window.addEventListener(eventoSessaoEncerrada, aoEncerrar);

    return () => window.removeEventListener(eventoSessaoEncerrada, aoEncerrar);
  }, []);

  const entrar = useCallback(async (identificador: string, senha: string) => {
    setUsuario(await entrarApi(identificador, senha));
    setSessaoEncerrada(false);
    setInatividade(false);
  }, []);

  const sair = useCallback(async () => {
    try {
      await sairApi();
    } finally {
      setSessaoEncerrada(false);
      setInatividade(false);
      setUsuario(null);
    }
  }, []);

  const sairPorInatividade = useCallback(async () => {
    await sairApi().catch(() => undefined);
    setSessaoEncerrada(false);
    setInatividade(true);
    setUsuario(null);
  }, []);

  const concluirTrocaSenha = useCallback(() => {
    setUsuario((atual) =>
      atual ? { ...atual, senhaProvisoria: false } : atual,
    );
  }, []);

  const concluirSegundoFator = useCallback(() => {
    setUsuario((atual) =>
      atual
        ? {
            ...atual,
            segundoFatorConfigurado: true,
            segundoFatorConfirmado: true,
          }
        : atual,
    );
  }, []);

  const valor = useMemo(
    () => ({
      usuario,
      carregando,
      sessaoEncerrada,
      inatividade,
      entrar,
      sair,
      sairPorInatividade,
      concluirTrocaSenha,
      concluirSegundoFator,
    }),
    [
      usuario,
      carregando,
      sessaoEncerrada,
      inatividade,
      entrar,
      sair,
      sairPorInatividade,
      concluirTrocaSenha,
      concluirSegundoFator,
    ],
  );

  return <ContextoSessao value={valor}>{children}</ContextoSessao>;
}

export default ProvedorSessao;
