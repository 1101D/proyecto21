import { Component, computed, effect, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ejemplo, leerMonto, pesos, saldos, transferencias, type Gasto } from './cuentas';

const CLAVE = 'gastos-angular';

function cargar(): { personas: string[]; gastos: Gasto[] } {
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE) ?? 'null');
    if (d && Array.isArray(d.personas) && Array.isArray(d.gastos)) return d;
  } catch {
    /* datos dañados: se usa el ejemplo */
  }
  return ejemplo();
}

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly inicial = cargar();
  readonly personas = signal<string[]>(this.inicial.personas);
  readonly gastos = signal<Gasto[]>(this.inicial.gastos);

  readonly saldos = computed(() => saldos(this.personas(), this.gastos()));
  readonly pagos = computed(() => transferencias(this.saldos()));
  readonly total = computed(() => this.gastos().reduce((s, g) => s + g.monto, 0));
  readonly maxSaldo = computed(() => Math.max(1, ...this.saldos().map((s) => Math.abs(s.saldo))));
  readonly pesos = pesos;

  nuevaPersona = '';
  descripcion = '';
  monto = '';
  pagadoPor = this.inicial.personas[0] ?? '';
  entre = new Set<string>(this.inicial.personas);
  readonly error = signal('');

  constructor() {
    effect(() => localStorage.setItem(CLAVE, JSON.stringify({ personas: this.personas(), gastos: this.gastos() })));
  }

  agregarPersona() {
    const nombre = this.nuevaPersona.trim().slice(0, 20);
    if (!nombre) return;
    if (this.personas().some((p) => p.toLowerCase() === nombre.toLowerCase())) {
      this.error.set(`${nombre} ya está en la lista.`);
      return;
    }
    this.personas.update((l) => [...l, nombre]);
    this.entre.add(nombre);
    if (!this.pagadoPor) this.pagadoPor = nombre;
    this.nuevaPersona = '';
    this.error.set('');
  }

  quitarPersona(p: string) {
    if (this.gastos().some((g) => g.pagadoPor === p || g.entre.includes(p))) {
      this.error.set(`${p} participa en gastos: bórralos primero.`);
      return;
    }
    this.personas.update((l) => l.filter((x) => x !== p));
    this.entre.delete(p);
    if (this.pagadoPor === p) this.pagadoPor = this.personas()[0] ?? '';
    this.error.set('');
  }

  alternar(p: string) {
    if (this.entre.has(p)) this.entre.delete(p);
    else this.entre.add(p);
  }

  agregarGasto() {
    const monto = leerMonto(this.monto);
    const entre = this.personas().filter((p) => this.entre.has(p));
    if (!this.descripcion.trim()) return this.error.set('Escribe en qué se gastó.');
    if (monto === null) return this.error.set('El monto debe ser un número mayor que cero (ej: 12.500).');
    if (!this.personas().includes(this.pagadoPor)) return this.error.set('Elige quién pagó.');
    if (!entre.length) return this.error.set('Marca entre quiénes se divide.');
    this.gastos.update((l) => [
      { id: crypto.randomUUID(), descripcion: this.descripcion.trim().slice(0, 60), monto, pagadoPor: this.pagadoPor, entre },
      ...l,
    ]);
    this.descripcion = '';
    this.monto = '';
    this.error.set('');
  }

  borrarGasto(id: string) {
    this.gastos.update((l) => l.filter((g) => g.id !== id));
  }

  reiniciar() {
    const e = ejemplo();
    this.personas.set(e.personas);
    this.gastos.set(e.gastos);
    this.entre = new Set(e.personas);
    this.pagadoPor = e.personas[0];
  }

  vaciar() {
    this.gastos.set([]);
  }

  textoEntre(g: Gasto) {
    return g.entre.length === this.personas().length ? 'entre todos' : `entre ${g.entre.join(', ')}`;
  }
}
