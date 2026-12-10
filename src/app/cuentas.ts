// Lógica de "gastos compartidos" (sin Angular): quién pagó, cuánto le toca a cada
// uno y el mínimo de transferencias para quedar a mano. Montos en pesos enteros.

export interface Gasto {
  id: string;
  descripcion: string;
  monto: number; // pesos chilenos, entero
  pagadoPor: string;
  entre: string[];
}

export interface Saldo {
  persona: string;
  pagado: number;
  leToca: number;
  saldo: number; // positivo: le deben · negativo: debe
}

export interface Transferencia {
  de: string;
  para: string;
  monto: number;
}

const clp = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 });
/** 12500 → "$12.500"; -388 → "−$388" */
export const pesos = (n: number) => (n < 0 ? '−' : '') + clp.format(Math.abs(n));

/** "$12.500", "12.500" o "12500" → 12500. Devuelve null si no es un monto válido. */
export function leerMonto(texto: string): number | null {
  const limpio = texto.replace(/[$\s.]/g, '').replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(limpio)) return null;
  const n = Math.round(Number(limpio));
  return n > 0 && n <= 100_000_000 ? n : null;
}

/** Reparte un monto en n partes enteras que suman exacto (los pesos que sobran van a los primeros). */
export function repartir(monto: number, n: number): number[] {
  const base = Math.floor(monto / n), resto = monto % n;
  return Array.from({ length: n }, (_, i) => base + (i < resto ? 1 : 0));
}

export function saldos(personas: string[], gastos: Gasto[]): Saldo[] {
  const s = new Map(personas.map((p) => [p, { persona: p, pagado: 0, leToca: 0, saldo: 0 }]));
  for (const g of gastos) {
    const pagador = s.get(g.pagadoPor);
    if (pagador) pagador.pagado += g.monto;
    const entre = g.entre.filter((p) => s.has(p));
    repartir(g.monto, entre.length || 1).forEach((parte, i) => {
      const quien = s.get(entre[i]);
      if (quien) quien.leToca += parte;
    });
  }
  return [...s.values()].map((x) => ({ ...x, saldo: x.pagado - x.leToca }));
}

/**
 * Pocas transferencias: el que más debe le paga al que más le deben, y así
 * sucesivamente. Con n personas nunca hacen falta más de n − 1 pagos.
 */
export function transferencias(lista: Saldo[]): Transferencia[] {
  const deudores = lista.filter((s) => s.saldo < 0).map((s) => ({ p: s.persona, m: -s.saldo })).sort((a, b) => b.m - a.m);
  const acreedores = lista.filter((s) => s.saldo > 0).map((s) => ({ p: s.persona, m: s.saldo })).sort((a, b) => b.m - a.m);
  const pagos: Transferencia[] = [];
  let i = 0, j = 0;
  while (i < deudores.length && j < acreedores.length) {
    const monto = Math.min(deudores[i].m, acreedores[j].m);
    if (monto > 0) pagos.push({ de: deudores[i].p, para: acreedores[j].p, monto });
    deudores[i].m -= monto;
    acreedores[j].m -= monto;
    if (deudores[i].m === 0) i++;
    if (acreedores[j].m === 0) j++;
  }
  return pagos;
}

export function ejemplo(): { personas: string[]; gastos: Gasto[] } {
  const personas = ['Dani', 'Cata', 'Nico', 'Fer'];
  return {
    personas,
    gastos: [
      { id: 'g1', descripcion: 'Carne y longanizas', monto: 48_500, pagadoPor: 'Dani', entre: personas },
      { id: 'g2', descripcion: 'Bebidas y hielo', monto: 18_900, pagadoPor: 'Cata', entre: personas },
      { id: 'g3', descripcion: 'Bencina al lago', monto: 32_000, pagadoPor: 'Nico', entre: ['Dani', 'Nico', 'Fer'] },
      { id: 'g4', descripcion: 'Pan y ensaladas', monto: 9_750, pagadoPor: 'Dani', entre: personas },
    ],
  };
}
