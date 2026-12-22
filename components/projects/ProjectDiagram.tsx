import type { Project, ProjectSlug } from "@/lib/projects";
import styles from "./projects.module.css";

type Labels = readonly string[];

/* Esquemas del mecanismo de cada sistema. Sustituyen a las capturas mientras
   los casos sean anónimos. Los colores salen de las clases del módulo. */
function QualityOperations({ labels }: { labels: Labels }) {
  const rows = [
    { y: 72, blocks: [[196, 44], [246, 30]] },
    { y: 132, blocks: [[196, 28], [230, 58], [294, 22]] },
    { y: 192, blocks: [[196, 62]] },
  ];
  return (
    <>
      {rows.map(({ y }) => (
        <path key={y} className={styles.line} d={`M88 132 C118 132 108 ${y} 140 ${y}`} />
      ))}
      <rect className={styles.solid} x="32" y="110" width="56" height="44" rx="8" />
      <path className={styles.onSolid} d="M44 124l16 12 16-12" />
      <text x="60" y="176" textAnchor="middle">{labels[0]}</text>
      {rows.map(({ y, blocks }, row) => (
        <g key={y}>
          <rect className={styles.surface} x="140" y={y - 23} width="228" height="46" rx="8" />
          <text x="152" y={y - 5}>{labels[row + 1]}</text>
          {blocks.map(([x, width], i) => (
            <rect key={x} className={i === blocks.length - 1 ? styles.mid : styles.soft} x={x - 44} y={y + 4} width={width} height="10" rx="3" />
          ))}
        </g>
      ))}
      <path className={styles.deadline} d="M308 40V224" />
      <text x="308" y="30" textAnchor="middle" className={styles.strong}>{labels[4]}</text>
    </>
  );
}

function PropertyPortal({ labels }: { labels: Labels }) {
  const plane = (y: number) => `M150 ${y - 44}L262 ${y}L150 ${y + 44}L38 ${y}Z`;
  return (
    <>
      <path className={styles.surface} d={plane(188)} />
      <path className={styles.soft} d="M98 186C116 166 150 168 158 182S138 208 118 204S88 198 98 186Z" />
      <path className={styles.surface} d={plane(132)} />
      <path className={styles.lineStrong} d="M76 132L126 126L170 142L216 124" />
      {[[76, 132], [126, 126], [170, 142], [216, 124]].map(([x, y]) => (
        <circle key={x} className={styles.mid} cx={x} cy={y} r="3.5" />
      ))}
      <path className={styles.surface} d={plane(76)} />
      <path className={styles.soft} d="M92 76L118 66L138 74L112 84Z" />
      <path className={styles.mid} d="M156 88L182 78L202 86L176 96Z" />
      <path className={styles.solid} d="M179 86C171 73 167 68 167 61A12 12 0 0 1 191 61C191 68 187 73 179 86Z" />
      <circle className={styles.dot} cx="179" cy="61" r="4" />
      {[76, 132, 188].map((y, i) => (
        <g key={y}>
          <path className={styles.line} d={`M262 ${y}H278`} />
          <text x="284" y={y + 4.5}>{labels[i]}</text>
        </g>
      ))}
    </>
  );
}

function SupportCenter({ labels }: { labels: Labels }) {
  return (
    <>
      <path className={styles.line} d="M92 128H140M252 104C270 104 266 72 284 72M252 152C270 152 266 184 284 184" />
      <circle className={styles.soft} cx="62" cy="128" r="30" />
      <path className={styles.wave} d="M48 122v12M55 114v28M62 119v18M69 111v34M76 122v12" />
      <text x="62" y="180" textAnchor="middle">{labels[0]}</text>
      <rect className={styles.surface} x="140" y="68" width="112" height="120" rx="10" />
      <circle className={styles.solid} cx="162" cy="92" r="10" />
      <text x="180" y="97" className={styles.strong}>{labels[1]}</text>
      {[118, 138, 158].map((y, i) => (
        <g key={y}>
          <circle className={styles.mid} cx="162" cy={y + 4} r="3" />
          <rect className={styles.soft} x="174" y={y} width={[62, 46, 54][i]} height="8" rx="3" />
        </g>
      ))}
      {[72, 184].map((y, i) => (
        <g key={y}>
          <rect className={i ? styles.surface : styles.solid} x="284" y={y - 21} width="94" height="42" rx="8" />
          <text x="331" y={y + 4.5} textAnchor="middle" className={i ? undefined : styles.textOnSolid}>{labels[i + 2]}</text>
        </g>
      ))}
    </>
  );
}

function CorporateSite({ labels }: { labels: Labels }) {
  return (
    <>
      <path className={styles.line} d="M168 128C200 128 192 80 226 80M168 128C200 128 192 178 226 178" />
      <rect className={styles.surface} x="32" y="50" width="136" height="156" rx="10" />
      <text x="48" y="76" className={styles.strong}>{labels[0]}</text>
      <rect className={styles.solid} x="48" y="92" width="104" height="26" rx="5" />
      <rect className={styles.soft} x="48" y="126" width="104" height="34" rx="5" />
      <rect className={styles.soft} x="48" y="168" width="48" height="22" rx="5" />
      <rect className={styles.mid} x="104" y="168" width="48" height="22" rx="5" />
      {[80, 178].map((y, i) => (
        <g key={y}>
          <rect className={styles.surface} x="226" y={y - 42} width="142" height="84" rx="10" />
          <text x="240" y={y - 20}>{labels[i + 1]}</text>
          <rect className={styles.solid} x="240" y={y - 8} width="114" height="12" rx="3" />
          <rect className={styles.soft} x="240" y={y + 10} width="70" height="20" rx="3" />
          <rect className={styles.mid} x="316" y={y + 10} width="38" height="20" rx="3" />
        </g>
      ))}
    </>
  );
}

const DRAWINGS: Record<ProjectSlug, (props: { labels: Labels }) => React.ReactNode> = {
  "quality-operations": QualityOperations,
  "property-portal": PropertyPortal,
  "support-center": SupportCenter,
  "corporate-site": CorporateSite,
};

/* En la portada el esquema acompaña a un texto que ya lo explica: va oculto a
   los lectores de pantalla. En la página del caso lleva descripción. */
export function ProjectDiagram({ slug, diagram, decorative = false }: {
  slug: ProjectSlug;
  diagram: Project["diagram"];
  decorative?: boolean;
}) {
  const Drawing = DRAWINGS[slug];
  return (
    <svg
      viewBox="0 0 400 256"
      className={styles.diagram}
      {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": diagram.alt })}
    >
      <Drawing labels={diagram.labels} />
    </svg>
  );
}
