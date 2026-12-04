import { useState, type FormEvent } from "react";

import type { NivelAcesso } from "../../compartilhado/servicos/autenticacaoService";
import {
  salvarUsuario,
  type CargoApi,
  type SetorApi,
  type UsuarioApi,
} from "../servicos/usuarioService";
import { nomesNivel } from "../rotulos";
import Janela from "./Janela";

type FormularioUsuarioProps = {
  usuario: UsuarioApi | null;
  cargos: CargoApi[];
  setores: SetorApi[];
  propriaConta: boolean;
  aoFechar: () => void;
  aoSalvar: (usuario: UsuarioApi) => void;
};

const classeCampo =
  "mt-1 w-full rounded-lg border border-borda bg-superficie px-3 py-2.5 text-sm outline-none placeholder:text-texto-suave focus:border-destaque disabled:bg-superficie-suave disabled:text-texto-secundario";

const niveis: NivelAcesso[] = ["FUNCIONARIO", "SUPERADMINISTRADOR"];

function FormularioUsuario({
  usuario,
  cargos,
  setores,
  propriaConta,
  aoFechar,
  aoSalvar,
}: FormularioUsuarioProps) {
  const [nome, setNome] = useState(usuario?.nome ?? "");
  const [email, setEmail] = useState(usuario?.email ?? "");
  const [nomeUsuario, setNomeUsuario] = useState(usuario?.nomeUsuario ?? "");
  const [nivelAcesso, setNivelAcesso] = useState<NivelAcesso>(
    usuario?.nivelAcesso ?? "FUNCIONARIO",
  );
  const [cargo, setCargo] = useState(
    usuario?.cargo ? String(usuario.cargo.id) : "",
  );
  const [setoresMarcados, setSetoresMarcados] = useState<number[]>(
    usuario?.setores.map((setor) => setor.id) ?? [],
  );
  const [senha, setSenha] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  function alternarSetor(id: number) {
    setSetoresMarcados((atuais) =>
      atuais.includes(id)
        ? atuais.filter((item) => item !== id)
        : [...atuais, id],
    );
  }

  async function aoEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setSalvando(true);
    setErro(null);

    try {
      const salvo = await salvarUsuario(
        {
          nome,
          email,
          nomeUsuario,
          nivelAcesso,
          cargo: cargo ? Number(cargo) : null,
          setores: setoresMarcados,
          ...(usuario ? {} : { senha }),
        },
        usuario?.id,
      );

      aoSalvar(salvo);
    } catch (erroSalvar) {
      setErro(
        erroSalvar instanceof Error
          ? erroSalvar.message
          : "Não foi possível salvar.",
      );
      setSalvando(false);
    }
  }

  return (
    <Janela
      titulo={usuario ? "Editar usuário" : "Cadastrar usuário"}
      aoFechar={aoFechar}
    >
      <form onSubmit={aoEnviar} className="space-y-4">
        <label className="block text-sm font-medium">
          Nome completo
          <input
            type="text"
            required
            maxLength={150}
            autoFocus
            value={nome}
            onChange={(evento) => setNome(evento.target.value)}
            className={classeCampo}
          />
        </label>

        <label className="block text-sm font-medium">
          E-mail
          <input
            type="email"
            maxLength={254}
            value={email}
            onChange={(evento) => setEmail(evento.target.value)}
            className={classeCampo}
          />
        </label>

        <label className="block text-sm font-medium">
          Nome de usuário
          <input
            type="text"
            maxLength={50}
            value={nomeUsuario}
            onChange={(evento) => setNomeUsuario(evento.target.value)}
            className={classeCampo}
          />
        </label>

        <p className="text-xs text-texto-secundario">
          Informe o e-mail, o nome de usuário ou os dois. Qualquer um deles
          serve para entrar.
        </p>

        <label className="block text-sm font-medium">
          Nível de acesso
          <select
            value={nivelAcesso}
            onChange={(evento) =>
              setNivelAcesso(evento.target.value as NivelAcesso)
            }
            disabled={propriaConta}
            className={classeCampo}
          >
            {niveis.map((nivel) => (
              <option key={nivel} value={nivel}>
                {nomesNivel[nivel]}
              </option>
            ))}
          </select>
        </label>

        {propriaConta && (
          <p className="text-xs text-texto-secundario">
            Você não pode mudar o próprio nível de acesso.
          </p>
        )}

        <label className="block text-sm font-medium">
          Cargo
          <select
            value={cargo}
            onChange={(evento) => setCargo(evento.target.value)}
            className={classeCampo}
          >
            <option value="">
              {nivelAcesso === "FUNCIONARIO" ? "Escolha o cargo" : "Sem cargo"}
            </option>
            {cargos.map((item) => (
              <option key={item.id} value={item.id}>
                {item.nome}
              </option>
            ))}
          </select>
          {nivelAcesso !== "FUNCIONARIO" && (
            <span className="mt-1 block text-xs font-normal text-texto-secundario">
              Opcional para superadministrador.
            </span>
          )}
        </label>

        <fieldset>
          <legend className="text-sm font-medium">Setores</legend>

          <div className="mt-2 grid grid-cols-2 gap-2">
            {setores.map((setor) => (
              <label
                key={setor.id}
                className="flex items-center gap-2 rounded-lg border border-borda px-3 py-2 text-sm"
              >
                <input
                  type="checkbox"
                  checked={setoresMarcados.includes(setor.id)}
                  onChange={() => alternarSetor(setor.id)}
                  className="accent-destaque"
                />
                {setor.nome}
              </label>
            ))}
          </div>

          <p className="mt-1 text-xs text-texto-secundario">
            {nivelAcesso === "FUNCIONARIO"
              ? "Marque pelo menos um setor."
              : "Opcional para superadministrador."}
          </p>
        </fieldset>

        {!usuario && (
          <label className="block text-sm font-medium">
            Senha inicial
            <input
              type="password"
              required
              autoComplete="new-password"
              value={senha}
              onChange={(evento) => setSenha(evento.target.value)}
              className={classeCampo}
            />
            <span className="mt-1 block text-xs font-normal text-texto-secundario">
              De 12 a 72 caracteres. A pessoa troca a senha no primeiro acesso.
              Entregue a senha à pessoa sem usar e-mail ou mensagem.
            </span>
          </label>
        )}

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
            {salvando ? "Salvando..." : usuario ? "Salvar" : "Cadastrar"}
          </button>
        </div>
      </form>
    </Janela>
  );
}

export default FormularioUsuario;
