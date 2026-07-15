# Routing en Angular

Documentación sobre el **Angular Router**: qué es, sus piezas principales, y cómo se usó para conectar los tres ejemplos de este proyecto (formulario reactivo, comunicación padre-hijo y ubicación con CSS).

---

## 1️⃣ ¿Qué es el Router?

El **Router** de Angular permite mostrar distintos componentes según la URL del navegador, sin recargar la página (es una *Single Page Application*). En vez de tener un archivo `.html` por cada "página", se define un mapa de **rutas** (`path` → `component`) y Angular decide qué componente renderizar dentro de un `<router-outlet>`.

### Piezas clave

| Elemento | Descripción |
|---|---|
| `Routes` | Arreglo de configuración: cada objeto define un `path` (URL) y el `component` que se debe mostrar. |
| `provideRouter(routes)` | Registra esas rutas en la aplicación (en proyectos standalone, se hace en `app.config.ts`). |
| `<router-outlet />` | Marcador de posición en la plantilla: aquí es donde el Router inserta el componente activo. |
| `routerLink` | Directiva para crear enlaces de navegación sin recargar la página (equivalente a `href`, pero manejado por Angular). |
| `redirectTo` / `pathMatch` | Permiten redirigir una ruta a otra (por ejemplo, la ruta raíz `''` hacia una ruta por defecto). |

---

## 2️⃣ Configuración base del proyecto

### `app.config.ts`
```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideClientHydration } from '@angular/platform-browser';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideClientHydration(),
  ],
};
```

> ⚠️ **Import necesario:** `provideRouter` se importa de `@angular/router`. En un proyecto standalone (como este), se agrega a la lista `providers: []` de `app.config.ts` — no existe un `RouterModule.forRoot()` porque no hay `NgModule` raíz.

### `app.routes.ts`
```ts
import { Routes } from '@angular/router';
import { RegistroForm } from './registro-form/registro-form';
import { ContadorPadre } from './contador/contador-padre/contador-padre';
import { LayoutCss } from './layout-css/layout-css';

export const routes: Routes = [
  { path: '', redirectTo: 'registro', pathMatch: 'full' },
  { path: 'registro', component: RegistroForm },
  { path: 'contador', component: ContadorPadre },
  { path: 'layout-css', component: LayoutCss },
];
```

- `{ path: '', redirectTo: 'registro', pathMatch: 'full' }`: cuando la URL está vacía (la raíz del sitio), redirige automáticamente a `/registro`. `pathMatch: 'full'` significa que la URL completa debe estar vacía (no solo empezar vacía), para evitar redirecciones accidentales en otras rutas.
- Cada entrada siguiente asocia una URL (`registro`, `contador`, `layout-css`) con el componente que Angular debe renderizar en esa ruta.

> ⚠️ **Import necesario:** `Routes` se importa de `@angular/router`. Cada componente usado en una ruta (`RegistroForm`, `ContadorPadre`, `LayoutCss`) se importa directamente desde su archivo — no requieren estar en ningún `imports: []`, ya que aquí no se usan en una plantilla HTML, sino como valor de configuración (`component: ...`).

### `app.ts` (componente raíz)
```ts
import { Component, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('estudio');
}
```

> ⚠️ **Imports necesarios:** `RouterOutlet` (para poder usar `<router-outlet />` en el HTML) y `RouterLink` (para poder usar el atributo `routerLink` en los enlaces) se importan de `@angular/router` y **deben** agregarse al arreglo `imports: []` del componente `App`, porque ambos se usan directamente en su plantilla.

### `app.html` (fragmento relevante)
```html
<nav style="display:flex; gap:1rem; padding:1rem; justify-content:center;">
  <a routerLink="/registro">Formulario reactivo</a>
  <a routerLink="/contador">Comunicación padre-hijo</a>
  <a routerLink="/layout-css">Ubicación con CSS</a>
</nav>

<router-outlet />
```

- Los tres `<a routerLink="...">` son la barra de navegación: al hacer clic, Angular cambia la URL y actualiza el componente mostrado **sin recargar la página**.
- `<router-outlet />` es el punto donde se inserta el componente correspondiente a la ruta activa.

---

## 3️⃣ Cómo se usó en los tres ejemplos del proyecto

| Ruta | Componente | Carpeta | Tema |
|---|---|---|---|
| `/registro` | `RegistroForm` | [src/app/registro-form/](../src/app/registro-form/) | Formularios reactivos + Observables vía servicio (ver [formularios-reactivos.md](./formularios-reactivos.md) y [observables-servicio.md](./observables-servicio.md)) |
| `/contador` | `ContadorPadre` (que a su vez usa `ContadorHijo`) | [src/app/contador/](../src/app/contador/) | Comunicación padre-hijo con `@Input`/`@Output` (ver [comunicacion-padre-hijo.md](./comunicacion-padre-hijo.md)) |
| `/layout-css` | `LayoutCss` | [src/app/layout-css/](../src/app/layout-css/) | Ubicación de elementos con CSS: Flexbox, Grid, `position`, `z-index` |

Cada componente es **independiente**: no sabe nada de los otros dos. El Router es lo único que los conecta, decidiendo cuál mostrar según la URL. Esto es una de las ventajas clave del routing: permite dividir una aplicación grande en piezas pequeñas y navegables, cada una enfocada en un solo tema.

---

## 4️⃣ Flujo de navegación

1. El usuario abre la aplicación en `/` → el Router aplica el `redirectTo` y navega a `/registro`.
2. `<router-outlet>` renderiza `RegistroForm`.
3. El usuario hace clic en el enlace "Comunicación padre-hijo" (`routerLink="/contador"`).
4. Angular actualiza la URL a `/contador` **sin recargar el navegador**, destruye `RegistroForm` y renderiza `ContadorPadre` dentro del mismo `<router-outlet>`.
5. Lo mismo ocurre al navegar a `/layout-css`.

---

## 5️⃣ Resumen de imports por archivo

| Archivo | Import | ¿Va en `imports: []`? |
|---|---|---|
| `app.config.ts` | `provideRouter` de `@angular/router` | No (va en `providers: []`) |
| `app.routes.ts` | `Routes` de `@angular/router` | No aplica (es un archivo de configuración, no un componente) |
| `app.ts` | `RouterOutlet`, `RouterLink` de `@angular/router` | **Sí**, ambos se usan en la plantilla `app.html` |
| Componentes de cada ruta (`RegistroForm`, `ContadorPadre`, `LayoutCss`) | Se importan en `app.routes.ts` como valor de `component` | No, ese arreglo no aplica ahí |
