# Comunicación Padre → Hijo e Hijo → Padre

Ejemplo con dos componentes standalone en [src/app/contador/](../src/app/contador/): `ContadorPadre` y `ContadorHijo`.

> ⚠️ **Import necesario:** al ser componentes *standalone*, `ContadorPadre` debe declarar `ContadorHijo` en su propio arreglo `imports: []` (no existe un `NgModule` central donde "declarar" componentes). Sin ese import, Angular no reconocería la etiqueta `<app-contador-hijo>` en la plantilla.

---

## 1️⃣ Padre → Hijo: `@Input()`

El componente hijo **recibe** datos del padre mediante una propiedad decorada con `@Input()`.

### `contador-hijo.ts`
```ts
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-contador-hijo',
  imports: [],
  templateUrl: './contador-hijo.html',
  styleUrl: './contador-hijo.css',
})
export class ContadorHijo {
  // Padre -> Hijo: el padre pasa el valor actual mediante un @Input.
  @Input() valor = 0;

  // Hijo -> Padre: el hijo avisa al padre que se pulsó un botón,
  // pero es el padre quien decide cómo actualizar el estado.
  @Output() incrementar = new EventEmitter<void>();
  @Output() decrementar = new EventEmitter<void>();

  onIncrementar(): void {
    this.incrementar.emit();
  }

  onDecrementar(): void {
    this.decrementar.emit();
  }
}
```

> 💡 **Import necesario:** `Input`, `Output` y `EventEmitter` se importan desde `@angular/core`. No requieren agregarse al arreglo `imports: []` del `@Component` (eso solo aplica a directivas/componentes/pipes usados en el HTML); son decoradores y clases de TypeScript, se importan como cualquier símbolo normal.

### `contador-hijo.html`
```html
<div class="contador-hijo">
  <p>Valor recibido del padre: <strong>{{ valor }}</strong></p>
  <button type="button" (click)="onDecrementar()">- Restar</button>
  <button type="button" (click)="onIncrementar()">+ Sumar</button>
</div>
```

---

## 2️⃣ Hijo → Padre: `@Output()` + `EventEmitter`

El hijo **no modifica** el valor directamente (no le pertenece); solo emite un evento cuando ocurre una acción (clic en un botón). El padre decide qué hacer con ese evento.

### `contador-padre.ts`
```ts
import { Component } from '@angular/core';
import { ContadorHijo } from '../contador-hijo/contador-hijo';

@Component({
  selector: 'app-contador-padre',
  imports: [ContadorHijo], // <- necesario para usar <app-contador-hijo> en el HTML
  templateUrl: './contador-padre.html',
  styleUrl: './contador-padre.css',
})
export class ContadorPadre {
  // Estado que vive únicamente en el padre.
  contador = 0;

  incrementarContador(): void {
    this.contador++;
  }

  decrementarContador(): void {
    this.contador--;
  }
}
```

### `contador-padre.html`
```html
<div class="contador-padre">
  <h2>Contador: {{ contador }}</h2>

  <!--
    [valor]="contador"        -> Padre a Hijo: pasa el estado actual.
    (incrementar)="..."       -> Hijo a Padre: escucha el evento emitido por el hijo.
    (decrementar)="..."
  -->
  <app-contador-hijo
    [valor]="contador"
    (incrementar)="incrementarContador()"
    (decrementar)="decrementarContador()"
  ></app-contador-hijo>
</div>
```

---

## 3️⃣ Cómo leer la sintaxis en el HTML

| Sintaxis | Dirección | Significado |
|---|---|---|
| `[valor]="contador"` | Padre → Hijo | Los corchetes `[ ]` indican *property binding*: el padre empuja el valor de su propiedad `contador` hacia el `@Input() valor` del hijo. |
| `(incrementar)="incrementarContador()"` | Hijo → Padre | Los paréntesis `( )` indican *event binding*: el padre escucha el evento `incrementar` (definido con `@Output()` en el hijo) y ejecuta su propio método cuando se dispara. |

---

## 4️⃣ Flujo completo

1. `ContadorPadre` renderiza `<app-contador-hijo [valor]="contador" ...>`, pasando el valor actual (`0` al inicio).
2. `ContadorHijo` muestra ese valor en su plantilla (`{{ valor }}`), sin poder modificarlo directamente.
3. El usuario hace clic en "+ Sumar" dentro del hijo → se ejecuta `onIncrementar()` → emite el evento `incrementar` con `this.incrementar.emit()`.
4. El padre, que está escuchando `(incrementar)="incrementarContador()"`, ejecuta `incrementarContador()` y aumenta `this.contador`.
5. Angular detecta el cambio en `contador` y vuelve a pasar el nuevo valor al hijo a través del `@Input()`, actualizando la vista.

Este patrón (estado en el padre, propagación hacia abajo con `@Input`, notificación hacia arriba con `@Output`) es la base de la comunicación entre componentes en Angular quienes no comparten un ancestro directo en el árbol de componentes.

---

## 5️⃣ Registro de rutas

Para navegar al ejemplo se agregó una ruta en [app.routes.ts](../src/app/app.routes.ts):
```ts
import { ContadorPadre } from './contador/contador-padre/contador-padre';

export const routes: Routes = [
  { path: 'contador', component: ContadorPadre },
];
```
Y un enlace en `app.html` usando `routerLink="/contador"`.

> ⚠️ **Import necesario:** para usar `routerLink` en una plantilla, el componente que la declara (`App`) debe importar `RouterLink` desde `@angular/router` y agregarlo a su arreglo `imports: []`.
