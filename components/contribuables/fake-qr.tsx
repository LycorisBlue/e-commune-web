interface FakeQrProps {
  size?: number;
}

const N = 25;

function buildCells(): number[] {
  const cells: number[] = [];
  const state = { seed: 7 };
  const rand = () => {
    state.seed = (state.seed * 9301 + 49297) % 233280;
    return state.seed / 233280;
  };
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      cells.push(rand() > 0.55 ? 1 : 0);
    }
  }
  const finder = (cx: number, cy: number) => {
    for (let y = 0; y < 7; y++) {
      for (let x = 0; x < 7; x++) {
        const i = (cy + y) * N + (cx + x);
        if (i >= cells.length) continue;
        const inner = x >= 2 && x <= 4 && y >= 2 && y <= 4;
        const edge = x === 0 || x === 6 || y === 0 || y === 6;
        cells[i] = edge || inner ? 1 : 0;
      }
    }
  };
  finder(0, 0);
  finder(N - 7, 0);
  finder(0, N - 7);
  return cells;
}

const CELLS = buildCells();

export function FakeQr({ size = 180 }: FakeQrProps) {
  const cells = CELLS;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${N} ${N}`}
      style={{ shapeRendering: "crispEdges" }}
      className="bg-white"
      aria-label="QR code"
      role="img"
    >
      {cells.map((c, i) => {
        if (!c) return null;
        const x = i % N;
        const y = Math.floor(i / N);
        return (
          <rect key={i} x={x} y={y} width={1} height={1} fill="#0F172A" />
        );
      })}
    </svg>
  );
}
