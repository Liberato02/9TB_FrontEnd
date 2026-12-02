import Janela from "../../administracao/componentes/Janela";
import { nomesNivel } from "../../administracao/rotulos";
import { useSessao } from "../sessao/contextoSessao";

function JanelaMinhaConta({ aoFechar }: { aoFechar: () => void }) {
  const { usuario } = useSessao();

  if (!usuario) {
    return null;
  }

  const dados = [
    ["Nome", usuario.nome],
    ["E-mail", usuario.email ?? "–"],
    ["Nome de usuário", usuario.nomeUsuario ?? "–"],
    ["Nível de acesso", nomesNivel[usuario.nivelAcesso]],
  ];

  return (
    <Janela titulo="Minha conta" aoFechar={aoFechar}>
      <dl className="space-y-4">
        {dados.map(([rotulo, valor]) => (
          <div key={rotulo}>
            <dt className="text-xs font-medium text-texto-secundario">
              {rotulo}
            </dt>

            <dd className="mt-1 text-sm">{valor}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-6 text-xs text-texto-secundario">
        {usuario.nivelAcesso === "SUPERADMINISTRADOR"
          ? "Para mudar esses dados, use a Gestão de usuários."
          : "Para mudar esses dados, procure o superadministrador."}
      </p>

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={aoFechar}
          className="rounded-lg border border-borda px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-superficie-suave"
        >
          Fechar
        </button>
      </div>
    </Janela>
  );
}

export default JanelaMinhaConta;
