import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { Lock, Plus, Search, UserCheck, Users, UserX } from "lucide-react";

import type { NivelAcesso } from "../../compartilhado/servicos/autenticacaoService";
import { useSessao } from "../../compartilhado/sessao/contextoSessao";
import FormularioUsuario from "../componentes/FormularioUsuario";
import Janela from "../componentes/Janela";
import RedefinirSenha from "../componentes/RedefinirSenha";
import { nomesNivel, nomesSituacao } from "../rotulos";
import {
  alterarSituacao,
  listarCargos,
  listarSetores,
  listarUsuarios,
  type AcaoConta,
  type CargoApi,
  type SetorApi,
  type SituacaoUsuario,
  type UsuarioApi,
} from "../servicos/usuarioService";

type Formulario = { usuario: UsuarioApi | null } | null;

type AcaoConfirmada = "bloquear" | "desativar" | "zerar-segundo-fator";

type Confirmacao = {
  usuario: UsuarioApi;
  acao: AcaoConfirmada;
} | null;

const titulosConfirmacao: Record<AcaoConfirmada, string> = {
  bloquear: "Bloquear conta",
  desativar: "Desativar conta",
  "zerar-segundo-fator": "Zerar segundo fator",
};

const textosConfirmacao: Record<AcaoConfirmada, string> = {
  bloquear:
    "perde o acesso na hora e só volta a entrar quando a conta for desbloqueada.",
  desativar:
    "perde o acesso na hora. A conta fica guardada e pode ser reativada depois.",
  "zerar-segundo-fator":
    "vai ler um QR code novo no Google Authenticator na próxima entrada. Se estiver usando a ÁRIA agora, continua conectado até sair.",
};

const botoesConfirmacao: Record<AcaoConfirmada, string> = {
  bloquear: "Bloquear",
  desativar: "Desativar",
  "zerar-segundo-fator": "Zerar",
};

const coresSituacao: Record<SituacaoUsuario, string> = {
  ATIVO: "bg-sucesso-suave text-sucesso",
  BLOQUEADO: "bg-alerta-suave text-alerta",
  INATIVO: "bg-superficie-suave text-texto-secundario",
};

const mensagensAcao: Record<AcaoConta, string> = {
  bloquear: "conta bloqueada.",
  desbloquear: "conta desbloqueada.",
  desativar: "conta desativada.",
  reativar: "conta reativada.",
  "zerar-segundo-fator":
    "segundo fator zerado. Na próxima entrada, a pessoa lê um QR code novo.",
};

const classeFiltro =
  "rounded-lg border border-borda bg-superficie px-3 py-2.5 text-sm outline-none focus:border-destaque disabled:bg-superficie-suave";

const classeAcao =
  "whitespace-nowrap rounded-md px-2 py-1 font-medium transition-colors hover:bg-superficie-suave disabled:opacity-60";

function formatarData(data: string): string {
  const resultado = /^(\d{4})-(\d{2})-(\d{2})/.exec(data);

  if (!resultado) {
    return "Não informada";
  }

  const [, ano, mes, dia] = resultado;

  return `${dia}/${mes}/${ano}`;
}

function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function GestaoUsuarios({ idConectado }: { idConectado: number }) {
  const [usuarios, setUsuarios] = useState<UsuarioApi[]>([]);
  const [cargos, setCargos] = useState<CargoApi[]>([]);
  const [setores, setSetores] = useState<SetorApi[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(false);
  const [pesquisa, setPesquisa] = useState("");
  const [filtroSituacao, setFiltroSituacao] = useState<SituacaoUsuario | "">(
    "",
  );
  const [filtroNivel, setFiltroNivel] = useState<NivelAcesso | "">("");
  const [filtroCargo, setFiltroCargo] = useState("");
  const [filtroSetor, setFiltroSetor] = useState("");
  const [formulario, setFormulario] = useState<Formulario>(null);
  const [confirmacao, setConfirmacao] = useState<Confirmacao>(null);
  const [redefinindo, setRedefinindo] = useState<UsuarioApi | null>(null);
  const [emAndamento, setEmAndamento] = useState<number | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [erroAcao, setErroAcao] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      try {
        const [dados, listaCargos, listaSetores] = await Promise.all([
          listarUsuarios(),
          listarCargos(),
          listarSetores(),
        ]);

        if (ativo) {
          setUsuarios(dados);
          setCargos(listaCargos);
          setSetores(listaSetores);
          setErro(false);
        }
      } catch (erroConsulta) {
        console.error("Erro ao carregar usuários:", erroConsulta);

        if (ativo) {
          setErro(true);
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    void carregar();

    return () => {
      ativo = false;
    };
  }, []);

  function substituir(atualizado: UsuarioApi) {
    setUsuarios((atuais) => {
      const existe = atuais.some((item) => item.id === atualizado.id);
      const lista = existe
        ? atuais.map((item) => (item.id === atualizado.id ? atualizado : item))
        : [...atuais, atualizado];

      return lista.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
    });
  }

  async function executar(usuario: UsuarioApi, acao: AcaoConta) {
    setConfirmacao(null);
    setEmAndamento(usuario.id);
    setAviso(null);
    setErroAcao(null);

    try {
      substituir(await alterarSituacao(usuario.id, acao));
      setAviso(`${usuario.nome}: ${mensagensAcao[acao]}`);
    } catch (erroExecutar) {
      setErroAcao(
        erroExecutar instanceof Error
          ? erroExecutar.message
          : "Não foi possível alterar a conta.",
      );
    } finally {
      setEmAndamento(null);
    }
  }

  function aoRedefinir(atualizado: UsuarioApi) {
    substituir(atualizado);
    setRedefinindo(null);
    setErroAcao(null);
    setAviso(
      `${atualizado.nome}: senha redefinida. Entregue a nova senha à pessoa.`,
    );
  }

  function aoSalvar(salvo: UsuarioApi) {
    const novo = !usuarios.some((item) => item.id === salvo.id);

    substituir(salvo);
    setFormulario(null);
    setErroAcao(null);
    setAviso(
      `${salvo.nome}: ${novo ? "usuário cadastrado." : "dados salvos."}`,
    );
  }

  const contar = (situacao: SituacaoUsuario) =>
    usuarios.filter((item) => item.situacao === situacao).length;

  const indicadores = [
    {
      titulo: "Total de usuários",
      valor: usuarios.length,
      icone: Users,
      cor: "text-texto",
    },
    {
      titulo: "Ativos",
      valor: contar("ATIVO"),
      icone: UserCheck,
      cor: "text-sucesso",
    },
    {
      titulo: "Bloqueados",
      valor: contar("BLOQUEADO"),
      icone: Lock,
      cor: "text-alerta",
    },
    {
      titulo: "Inativos",
      valor: contar("INATIVO"),
      icone: UserX,
      cor: "text-texto-suave",
    },
  ];

  const termo = normalizar(pesquisa);

  const filtrados = usuarios.filter(
    (item) =>
      (!filtroSituacao || item.situacao === filtroSituacao) &&
      (!filtroNivel || item.nivelAcesso === filtroNivel) &&
      (!filtroCargo || String(item.cargo?.id) === filtroCargo) &&
      (!filtroSetor ||
        item.setores.some((setor) => String(setor.id) === filtroSetor)) &&
      [item.nome, item.email ?? "", item.nomeUsuario ?? ""].some((campo) =>
        normalizar(campo).includes(termo),
      ),
  );

  const filtrando = Boolean(
    termo || filtroSituacao || filtroNivel || filtroCargo || filtroSetor,
  );
  const indisponivel = carregando || erro;

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {indicadores.map((indicador) => {
          const Icone = indicador.icone;

          return (
            <article
              key={indicador.titulo}
              className="min-w-0 rounded-xl border border-borda bg-superficie p-4"
            >
              <Icone size={21} className={indicador.cor} />

              <p className="mt-2 text-sm text-texto-secundario">
                {indicador.titulo}
              </p>

              <h3 className="mt-1 font-titulo text-4xl font-bold text-texto">
                {indisponivel ? "–" : indicador.valor.toLocaleString("pt-BR")}
              </h3>
            </article>
          );
        })}
      </section>

      <section className="rounded-xl border border-borda bg-superficie p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <h2 className="font-titulo text-2xl font-bold">Usuários</h2>

            <p
              className="mt-1 text-sm text-texto-secundario"
              aria-live="polite"
            >
              {carregando
                ? "Carregando usuários..."
                : erro
                  ? "Lista de usuários indisponível."
                  : filtrando
                    ? `${filtrados.length.toLocaleString("pt-BR")} de ${usuarios.length.toLocaleString("pt-BR")} usuários correspondem à pesquisa e aos filtros.`
                    : "Em ordem alfabética."}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setFormulario({ usuario: null })}
            disabled={indisponivel}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-coral px-5 py-2.5 text-sm font-semibold text-noite transition-colors hover:bg-coral-forte disabled:opacity-60"
          >
            <Plus size={17} />
            Cadastrar usuário
          </button>
        </div>

        <div className="mt-5 flex flex-col gap-3 md:flex-row">
          <div className="relative w-full md:max-w-sm">
            <Search
              size={18}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-texto-suave"
            />

            <input
              type="search"
              placeholder="Pesquisar por nome, e-mail ou usuário"
              aria-label="Pesquisar por nome, e-mail ou nome de usuário"
              value={pesquisa}
              onChange={(evento) => setPesquisa(evento.target.value)}
              disabled={indisponivel}
              className="w-full rounded-lg border border-borda bg-superficie py-2.5 pr-3 pl-10 text-sm outline-none placeholder:text-texto-suave focus:border-destaque disabled:bg-superficie-suave"
            />
          </div>

          <select
            aria-label="Filtrar por situação"
            value={filtroSituacao}
            onChange={(evento) =>
              setFiltroSituacao(evento.target.value as SituacaoUsuario | "")
            }
            disabled={indisponivel}
            className={classeFiltro}
          >
            <option value="">Todas as situações</option>
            {(Object.keys(nomesSituacao) as SituacaoUsuario[]).map(
              (situacao) => (
                <option key={situacao} value={situacao}>
                  {nomesSituacao[situacao]}
                </option>
              ),
            )}
          </select>

          <select
            aria-label="Filtrar por nível de acesso"
            value={filtroNivel}
            onChange={(evento) =>
              setFiltroNivel(evento.target.value as NivelAcesso | "")
            }
            disabled={indisponivel}
            className={classeFiltro}
          >
            <option value="">Todos os níveis</option>
            {(Object.keys(nomesNivel) as NivelAcesso[]).map((nivel) => (
              <option key={nivel} value={nivel}>
                {nomesNivel[nivel]}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por cargo"
            value={filtroCargo}
            onChange={(evento) => setFiltroCargo(evento.target.value)}
            disabled={indisponivel}
            className={classeFiltro}
          >
            <option value="">Todos os cargos</option>
            {cargos.map((item) => (
              <option key={item.id} value={item.id}>
                {item.nome}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por setor"
            value={filtroSetor}
            onChange={(evento) => setFiltroSetor(evento.target.value)}
            disabled={indisponivel}
            className={classeFiltro}
          >
            <option value="">Todos os setores</option>
            {setores.map((setor) => (
              <option key={setor.id} value={setor.id}>
                {setor.nome}
              </option>
            ))}
          </select>
        </div>

        {aviso && (
          <p
            role="status"
            className="mt-4 rounded-lg bg-sucesso-suave px-3 py-2 text-sm text-sucesso"
          >
            {aviso}
          </p>
        )}

        {erroAcao && (
          <p
            role="alert"
            className="mt-4 rounded-lg bg-erro-suave px-3 py-2 text-sm text-erro"
          >
            {erroAcao}
          </p>
        )}

        <div className="mt-5 overflow-x-auto" aria-busy={carregando}>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-borda text-texto-secundario">
              <tr>
                <th className="px-3 py-3 font-medium">Nome</th>
                <th className="px-3 py-3 font-medium">E-mail</th>
                <th className="px-3 py-3 font-medium">Nome de usuário</th>
                <th className="px-3 py-3 font-medium">Nível</th>
                <th className="px-3 py-3 font-medium">Cargo</th>
                <th className="px-3 py-3 font-medium">Setor</th>
                <th className="px-3 py-3 font-medium">Situação</th>
                <th className="px-3 py-3 font-medium">Criado em</th>
                <th className="px-3 py-3 font-medium">Ações</th>
              </tr>
            </thead>

            <tbody>
              {carregando && (
                <tr>
                  <td
                    colSpan={9}
                    className="px-3 py-8 text-center text-texto-suave"
                  >
                    Carregando usuários...
                  </td>
                </tr>
              )}

              {!carregando && erro && (
                <tr>
                  <td
                    colSpan={9}
                    role="alert"
                    className="px-3 py-8 text-center text-erro"
                  >
                    Não foi possível carregar os usuários. Verifique a conexão
                    com o backend.
                  </td>
                </tr>
              )}

              {!indisponivel && filtrados.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="px-3 py-8 text-center text-texto-suave"
                  >
                    Nenhum usuário corresponde à pesquisa e aos filtros.
                  </td>
                </tr>
              )}

              {!indisponivel &&
                filtrados.map((item) => {
                  const propria = item.id === idConectado;
                  const ocupado = emAndamento === item.id;

                  return (
                    <tr
                      key={item.id}
                      className="border-b border-borda last:border-0"
                    >
                      <td className="px-3 py-4 font-medium">
                        {item.nome}
                        {propria && (
                          <span className="ml-2 text-xs font-normal text-texto-secundario">
                            (você)
                          </span>
                        )}
                      </td>

                      <td className="px-3 py-4">{item.email ?? "–"}</td>

                      <td className="px-3 py-4">{item.nomeUsuario ?? "–"}</td>

                      <td className="px-3 py-4">
                        {nomesNivel[item.nivelAcesso]}
                      </td>

                      <td className="px-3 py-4">{item.cargo?.nome ?? "–"}</td>

                      <td className="px-3 py-4">
                        {item.setores.length > 0
                          ? item.setores.map((setor) => setor.nome).join(", ")
                          : "–"}
                      </td>

                      <td className="px-3 py-4">
                        <span
                          className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${coresSituacao[item.situacao]}`}
                        >
                          {nomesSituacao[item.situacao]}
                        </span>

                        {item.senhaProvisoria && (
                          <span className="mt-1 block text-xs text-texto-secundario">
                            Senha provisória
                          </span>
                        )}

                        {!item.segundoFatorConfigurado && (
                          <span className="mt-1 block text-xs text-texto-secundario">
                            Sem segundo fator
                          </span>
                        )}
                      </td>

                      <td className="px-3 py-4 tabular-nums">
                        {formatarData(item.dataCriacao)}
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => setFormulario({ usuario: item })}
                            disabled={ocupado}
                            className={`${classeAcao} text-destaque`}
                          >
                            Editar
                          </button>

                          {!propria && (
                            <button
                              type="button"
                              onClick={() => setRedefinindo(item)}
                              disabled={ocupado}
                              className={`${classeAcao} text-destaque`}
                            >
                              Redefinir senha
                            </button>
                          )}

                          {item.segundoFatorConfigurado && !propria && (
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmacao({
                                  usuario: item,
                                  acao: "zerar-segundo-fator",
                                })
                              }
                              disabled={ocupado}
                              className={`${classeAcao} text-destaque`}
                            >
                              Zerar segundo fator
                            </button>
                          )}

                          {item.situacao === "ATIVO" && !propria && (
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmacao({
                                  usuario: item,
                                  acao: "bloquear",
                                })
                              }
                              disabled={ocupado}
                              className={`${classeAcao} text-alerta`}
                            >
                              Bloquear
                            </button>
                          )}

                          {item.situacao === "BLOQUEADO" && (
                            <button
                              type="button"
                              onClick={() => void executar(item, "desbloquear")}
                              disabled={ocupado}
                              className={`${classeAcao} text-destaque`}
                            >
                              Desbloquear
                            </button>
                          )}

                          {item.situacao !== "INATIVO" && !propria && (
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmacao({
                                  usuario: item,
                                  acao: "desativar",
                                })
                              }
                              disabled={ocupado}
                              className={`${classeAcao} text-erro`}
                            >
                              Desativar
                            </button>
                          )}

                          {item.situacao === "INATIVO" && (
                            <button
                              type="button"
                              onClick={() => void executar(item, "reativar")}
                              disabled={ocupado}
                              className={`${classeAcao} text-sucesso`}
                            >
                              Reativar
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </section>

      {formulario && (
        <FormularioUsuario
          usuario={formulario.usuario}
          cargos={cargos}
          setores={setores}
          propriaConta={formulario.usuario?.id === idConectado}
          aoFechar={() => setFormulario(null)}
          aoSalvar={aoSalvar}
        />
      )}

      {redefinindo && (
        <RedefinirSenha
          usuario={redefinindo}
          aoFechar={() => setRedefinindo(null)}
          aoSalvar={aoRedefinir}
        />
      )}

      {confirmacao && (
        <Janela
          titulo={titulosConfirmacao[confirmacao.acao]}
          aoFechar={() => setConfirmacao(null)}
        >
          <p className="text-sm leading-6 text-texto-secundario">
            {confirmacao.usuario.nome} {textosConfirmacao[confirmacao.acao]}
          </p>

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setConfirmacao(null)}
              className="rounded-lg border border-borda px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-superficie-suave"
            >
              Cancelar
            </button>

            <button
              type="button"
              autoFocus
              onClick={() =>
                void executar(confirmacao.usuario, confirmacao.acao)
              }
              className="rounded-lg bg-coral px-5 py-2.5 text-sm font-semibold text-noite transition-colors hover:bg-coral-forte"
            >
              {botoesConfirmacao[confirmacao.acao]}
            </button>
          </div>
        </Janela>
      )}
    </div>
  );
}

function Usuarios() {
  const { usuario } = useSessao();

  if (usuario?.nivelAcesso !== "SUPERADMINISTRADOR") {
    return <Navigate to="/" replace />;
  }

  return <GestaoUsuarios idConectado={usuario.id} />;
}

export default Usuarios;
