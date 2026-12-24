'use client';

export default function BotaoImprimir() {
  return (
    <button onClick={() => window.print()} className="rounded bg-marca px-4 py-1 text-white hover:bg-marca-dark">
      Imprimir
    </button>
  );
}
