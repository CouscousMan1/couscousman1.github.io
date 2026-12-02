// Logos des logiciels de la page À propos.
// Blender, Maya et Unreal Engine : tracés officiels (paquet Simple Icons, CC0).
// Les autres n'ont pas de tracé libre : pastilles aux couleurs et aux lettres de leur icône d'application.

type Mark = { path: string; color: string } | { letters: string; bg: string; fg: string; font?: string };

const MARKS: Record<string, Mark> = {
  Blender: {
    color: "#E87D0D",
    path: "M12.51 13.214c.046-.8.438-1.506 1.03-2.006a3.424 3.424 0 0 1 2.212-.79c.85 0 1.631.3 2.211.79.592.5.983 1.206 1.028 2.005.045.823-.285 1.586-.865 2.153a3.389 3.389 0 0 1-2.374.938 3.393 3.393 0 0 1-2.376-.938c-.58-.567-.91-1.33-.865-2.152M7.35 14.831c.006.314.106.922.256 1.398a7.372 7.372 0 0 0 1.593 2.757 8.227 8.227 0 0 0 2.787 2.001 8.947 8.947 0 0 0 3.66.76 8.964 8.964 0 0 0 3.657-.772 8.285 8.285 0 0 0 2.785-2.01 7.428 7.428 0 0 0 1.592-2.762 6.964 6.964 0 0 0 .25-3.074 7.123 7.123 0 0 0-1.016-2.779 7.764 7.764 0 0 0-1.852-2.043h.002L13.566 2.55l-.02-.015c-.492-.378-1.319-.376-1.86.002-.547.382-.609 1.015-.123 1.415l-.001.001 3.126 2.543-9.53.01h-.013c-.788.001-1.545.518-1.695 1.172-.154.665.38 1.217 1.2 1.22V8.9l4.83-.01-8.62 6.617-.034.025c-.813.622-1.075 1.658-.563 2.313.52.667 1.625.668 2.447.004L7.414 14s-.069.52-.063.831zm12.09 1.741c-.97.988-2.326 1.548-3.795 1.55-1.47.004-2.827-.552-3.797-1.538a4.51 4.51 0 0 1-1.036-1.622 4.282 4.282 0 0 1 .282-3.519 4.702 4.702 0 0 1 1.153-1.371c.942-.768 2.141-1.183 3.396-1.185 1.256-.002 2.455.41 3.398 1.175.48.391.87.854 1.152 1.367a4.28 4.28 0 0 1 .522 1.706 4.236 4.236 0 0 1-.239 1.811 4.54 4.54 0 0 1-1.035 1.626",
  },
  Maya: {
    color: "#37A5CC",
    path: "M4.348 0 .69 2.203v16.875l3.657-2.203h17.297V1.219c0-.67-.551-1.219-1.22-1.219H4.349zm18.297 3.75v14.125H4.627l-1.943 1.17v3.736c0 .67.55 1.219 1.218 1.219H23.31V3.75h-.664zm-14.471.025h2.937l1.885 7.508 1.977-7.48-.012-.028h2.857v9.354h-2.216v-6.04l-1.565 6.026v.014h-2.203l-1.656-6.28v6.28H8.174V3.775zm1.33 14.762h1.18l1.068 3.543h-.902l-.217-.773H9.568l-.197.773h-.88l1.013-3.543zm1.918 0h.932l.648 1.494.643-1.494h.894l-1.113 2.133v1.41h-.887v-1.406l-1.117-2.137zm3.826 0h1.18l1.068 3.543h-.9l-.217-.773h-1.065l-.197.773h-.88l1.011-3.543zm-5.156.582-.362 1.53h.73l-.368-1.53zm5.744 0-.36 1.53h.73l-.37-1.53z",
  },
  "Unreal Engine": {
    color: "#0E1128",
    path: "M12 0a12 12 0 1012 12A12 12 0 0012 0zm0 23.52A11.52 11.52 0 1123.52 12 11.52 11.52 0 0112 23.52zm7.13-9.791c-.206.997-1.126 3.557-4.06 4.942l-1.179-1.325-1.988 2a7.338 7.338 0 01-5.804-2.978 2.859 2.859 0 00.65.123c.326.006.678-.114.678-.66v-5.394a.89.89 0 00-1.116-.89c-.92.212-1.656 2.509-1.656 2.509a7.304 7.304 0 012.528-5.597 7.408 7.408 0 013.73-1.721c-1.006.573-1.57 1.507-1.57 2.29 0 1.262.76 1.109.984.923v7.28a1.157 1.157 0 00.148.256 1.075 1.075 0 00.88.445c.76 0 1.747-.868 1.747-.868V9.172c0-.6-.452-1.324-.905-1.572 0 0 .838-.149 1.484.346a5.537 5.537 0 01.387-.425c1.508-1.48 2.929-1.902 4.112-2.112 0 0-2.151 1.69-2.151 3.96 0 1.687.043 5.801.043 5.801.799.771 1.986-.342 3.059-1.441Z",
  },
  Photoshop: { letters: "Ps", bg: "#001E36", fg: "#31A8FF" },
  "After Effects": { letters: "Ae", bg: "#00005B", fg: "#9999FF" },
  InDesign: { letters: "Id", bg: "#49021F", fg: "#FF3366" },
  "Substance 3D Painter": { letters: "Pt", bg: "#0A2E2A", fg: "#3FE0B0" },
  ZBrush: { letters: "Z", bg: "linear-gradient(145deg,#4a4a4a,#111)", fg: "#e8e8e8", font: "Georgia, 'Times New Roman', serif" },
  "Nomad Sculpt": { letters: "N", bg: "linear-gradient(145deg,#ff8a3d,#c2185b)", fg: "#fff" },
  Procreate: { letters: "P", bg: "linear-gradient(145deg,#2b2b2b,#000)", fg: "#ffb703" },
  "Procreate Dreams": { letters: "D", bg: "linear-gradient(145deg,#2b2b2b,#000)", fg: "#c77dff" },
  "Camtasia Studio": { letters: "C", bg: "#3FAE49", fg: "#fff" },
};

/** Petit logo carré (bord encré, ombre BD) devant le nom d'un logiciel. Rien si le logiciel est inconnu. */
export function SoftwareLogo({ name }: { name: string }) {
  const m = MARKS[name];
  if (!m) return <span aria-hidden="true" className="inline-block size-9 shrink-0" />;
  const tile = "grid size-9 shrink-0 place-items-center rounded-[0.6rem] border-2 border-ink shadow-[2px_2px_0_var(--color-ink)]";
  if ("path" in m)
    return (
      <span aria-hidden="true" className={`${tile} bg-white`}>
        <svg viewBox="0 0 24 24" className="size-6" fill={m.color}>
          <path d={m.path} />
        </svg>
      </span>
    );
  return (
    <span
      aria-hidden="true"
      className={tile}
      style={{ background: m.bg, color: m.fg, fontFamily: m.font ?? "system-ui, 'Segoe UI', Arial, sans-serif", fontWeight: 700, fontSize: m.letters.length > 1 ? "1rem" : "1.15rem", letterSpacing: "-0.02em" }}
    >
      {m.letters}
    </span>
  );
}
