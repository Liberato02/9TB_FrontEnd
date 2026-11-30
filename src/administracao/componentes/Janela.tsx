import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

type JanelaProps = {
  titulo: string;
  aoFechar: () => void;
  children: ReactNode;
};

function Janela({ titulo, aoFechar, children }: JanelaProps) {
  useEffect(() => {
    function aoTeclar(evento: KeyboardEvent) {
      if (evento.key === "Escape") {
        aoFechar();
      }
    }

    window.addEventListener("keydown", aoTeclar);

    return () => window.removeEventListener("keydown", aoTeclar);
  }, [aoFechar]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-noite/70 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-janela"
        className="max-h-full w-full max-w-lg overflow-y-auto rounded-xl border border-borda bg-superficie p-6 text-texto"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="titulo-janela" className="font-titulo text-2xl font-bold">
            {titulo}
          </h2>

          <button
            type="button"
            onClick={aoFechar}
            aria-label="Fechar"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-texto-secundario transition-colors hover:bg-superficie-suave hover:text-texto"
          >
            <X size={19} />
          </button>
        </div>

        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}

export default Janela;
