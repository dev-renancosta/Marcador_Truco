interface LetreiroProps {
  text: string;
  /** Altura da linha em unidades do viewBox (largura = 1000). */
  height: number;
  /** Largura da fonte variável, de 62 (espremida) a 125 (esticada). */
  wdth: number;
  className?: string;
  delay?: number;
}

/** Linha de cartaz que sempre preenche a largura, como tipo de madeira calçado na rama. */
export function Letreiro({ text, height, wdth, className = '', delay = 0 }: LetreiroProps) {
  // Archivo 900: a caixa alta tem 0,686 do corpo
  const size = height / 0.686;
  return (
    <svg
      viewBox={`0 0 1000 ${height}`}
      preserveAspectRatio="none"
      className={`letreiro ${/[ÀÁÂÃÉÊÍÓÔÕÚ]/.test(text) ? 'letreiro--acento' : ''} ${className}`}
      style={{ animationDelay: `${delay}ms` }}
      aria-hidden="true"
    >
      <text
        x="0"
        y={height - 2}
        textLength="1000"
        lengthAdjust="spacingAndGlyphs"
        fontSize={size}
        style={{ fontVariationSettings: `'wdth' ${wdth}, 'wght' 900` }}
      >
        {text}
      </text>
    </svg>
  );
}
