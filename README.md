# 💸 Gastos compartidos — Angular

Anota quién pagó qué en un asado, viaje o casa compartida, y la app calcula
**quién le debe a quién con la menor cantidad de transferencias**.

![Gastos compartidos](captura.png)

## Qué tiene

- **Angular 22**: componentes standalone, **signals** (`signal`, `computed`, `effect`)
  y el nuevo control flow (`@for`, `@if`, `@empty`).
- Cada gasto se divide entre todos o solo entre algunos.
- **Pesos exactos:** reparte en enteros sin perder ni inventar un peso
  (10.000 entre 3 = 3.334 + 3.333 + 3.333).
- **Pocas transferencias:** el que más debe le paga al que más le deben; con
  n personas nunca hacen falta más de n − 1 pagos.
- Barras de saldo (debe en rojo, le deben en verde) y montos en formato chileno.
- Se guarda en el navegador. **7 tests** con Vitest (lógica + componente).

## Correr

```bash
npm install
npx ng test --watch=false
npx ng serve          # http://localhost:4200  ·  npx ng build → dist/ para cualquier hosting
```

---
Proyecto 21 del portafolio de [dangrares.cl](https://dangrares.cl).
