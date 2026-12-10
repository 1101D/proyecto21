import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
  });

  it('muestra el ejemplo y las transferencias', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const html = fixture.nativeElement as HTMLElement;
    expect(html.querySelector('h1')?.textContent).toContain('Gastos compartidos');
    expect(html.querySelectorAll('.gastos li').length).toBe(4);
    expect(html.querySelectorAll('.pago').length).toBeGreaterThan(0);
  });

  it('agrega un gasto y actualiza el total', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    const antes = app.total();
    app.descripcion = 'Helados';
    app.monto = '8.000';
    app.agregarGasto();
    expect(app.total()).toBe(antes + 8000);
    app.monto = 'abc';
    app.descripcion = 'x';
    app.agregarGasto();
    expect(app.error()).toContain('monto');
  });
});
