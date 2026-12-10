import { ejemplo, leerMonto, pesos, repartir, saldos, transferencias } from './cuentas';

describe('gastos compartidos', () => {
  it('lee montos chilenos', () => {
    expect(leerMonto('$12.500')).toBe(12500);
    expect(leerMonto('12500')).toBe(12500);
    expect(leerMonto(' 9.990 ')).toBe(9990);
    expect(leerMonto('abc')).toBeNull();
    expect(leerMonto('0')).toBeNull();
    expect(pesos(12500)).toBe('$12.500');
    expect(pesos(-388)).toBe('−$388');
  });

  it('reparte sin perder ni inventar pesos', () => {
    expect(repartir(10_000, 3)).toEqual([3334, 3333, 3333]);
    expect(repartir(9_750, 4).reduce((a, b) => a + b)).toBe(9_750);
  });

  it('los saldos siempre suman cero', () => {
    const { personas, gastos } = ejemplo();
    const s = saldos(personas, gastos);
    expect(s.reduce((a, x) => a + x.saldo, 0)).toBe(0);
    expect(s.find((x) => x.persona === 'Dani')!.pagado).toBe(58_250);
  });

  it('transferencias: quedan todos a mano con n − 1 pagos o menos', () => {
    const { personas, gastos } = ejemplo();
    const s = saldos(personas, gastos);
    const pagos = transferencias(s);
    expect(pagos.length).toBeLessThanOrEqual(personas.length - 1);
    const final = new Map(s.map((x) => [x.persona, x.saldo]));
    for (const p of pagos) {
      final.set(p.de, final.get(p.de)! + p.monto);
      final.set(p.para, final.get(p.para)! - p.monto);
    }
    expect([...final.values()].every((v) => v === 0)).toBe(true);
  });

  it('caso simple: uno pagó todo', () => {
    const s = saldos(['A', 'B'], [{ id: '1', descripcion: 'x', monto: 10_000, pagadoPor: 'A', entre: ['A', 'B'] }]);
    expect(transferencias(s)).toEqual([{ de: 'B', para: 'A', monto: 5_000 }]);
  });
});
