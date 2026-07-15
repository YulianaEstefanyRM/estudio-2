# Observables a través de un Servicio

Ejemplo de cómo compartir estado entre componentes usando un **servicio** con un **Observable** de RxJS, aplicado al formulario de registro de [formularios-reactivos.md](./formularios-reactivos.md).

---

## 1️⃣ ¿Por qué un servicio con Observables?

Antes, el componente `RegistroForm` guardaba los registros en un array local (`registros: Registro[]`). Eso funciona, pero tiene un problema: **ese estado solo vive dentro del componente**. Si otro componente (por ejemplo, un dashboard) necesitara mostrar los mismos registros, no tendría forma de acceder a ellos.

La solución es mover el estado a un **servicio** (que Angular provee como singleton) y exponerlo como un **Observable**. Así:
- Cualquier componente puede inyectar el servicio y suscribirse a los mismos datos.
- Cuando el estado cambia, todos los suscriptores se actualizan automáticamente.
- El componente deja de encargarse de "guardar" datos; solo reacciona a ellos.

---

## 2️⃣ El servicio: `registro.ts`

```ts
import { Service } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Registro {
  nombre: string;
  email: string;
  edad: number;
  pais: string;
  aceptaTerminos: boolean;
  comentarios: string;
}

@Service()
export class RegistroService {
  // Estado privado: solo el servicio puede modificarlo.
  private registrosSubject = new BehaviorSubject<Registro[]>([]);

  // Observable público de solo lectura para que los componentes se suscriban.
  registros$: Observable<Registro[]> = this.registrosSubject.asObservable();

  agregarRegistro(registro: Registro): void {
    const actuales = this.registrosSubject.value;
    this.registrosSubject.next([...actuales, registro]);
  }
}
```

> Nota: en esta versión de Angular, `@Service()` es el decorador para clases inyectables (equivalente moderno de `@Injectable({ providedIn: 'root' })`). Ambos registran la clase como singleton disponible en toda la aplicación sin necesidad de declararla en un `NgModule`.

> ⚠️ **Imports necesarios en el servicio:**
> - `Service` (o `Injectable`) se importa de `@angular/core`.
> - `BehaviorSubject` y `Observable` se importan de `rxjs` (dependencia que ya viene instalada con Angular, no requiere `npm install` adicional).
>
> ✅ **No va en `imports: []`:** los servicios **nunca** se agregan al arreglo `imports: []` de un componente (ese arreglo es solo para componentes/directivas/pipes de la plantilla). Un servicio se obtiene por inyección de dependencias: con `inject(RegistroService)` o como parámetro del constructor.

### Piezas clave

| Elemento | Explicación |
|---|---|
| `BehaviorSubject<Registro[]>` | Un tipo especial de Observable que **guarda el último valor emitido** y lo entrega inmediatamente a cualquiera que se suscriba (por eso se inicializa con `[]`). |
| `.asObservable()` | Expone el Subject como un `Observable` de solo lectura, para que los componentes no puedan llamar `.next()` directamente desde afuera y romper el encapsulamiento. |
| `.value` | Permite leer el valor actual del `BehaviorSubject` de forma síncrona (solo disponible en `BehaviorSubject`, no en `Subject` ni `Observable`). |
| `.next(nuevoValor)` | Emite un nuevo valor a todos los suscriptores activos. |

---

## 3️⃣ Consumir el Observable en el componente (suscripción tradicional)

En vez de delegar la suscripción a la plantilla con `| async`, el componente puede suscribirse **manualmente** en TypeScript, guardar el resultado en una propiedad normal (`registros: Registro[]`) y desuscribirse cuando se destruye.

```ts
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { Registro, RegistroService } from './registro';

@Component({
  selector: 'app-registro-form',
  imports: [ReactiveFormsModule],
  templateUrl: './registro-form.html',
  styleUrl: './registro-form.css',
})
export class RegistroForm implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private registroService = inject(RegistroService);
  private registrosSub!: Subscription;

  // Array plano: el componente sí guarda una copia local del estado.
  registros: Registro[] = [];

  formulario: FormGroup = this.fb.group({ /* ... */ });

  get f() {
    return this.formulario.controls;
  }

  ngOnInit(): void {
    this.registrosSub = this.registroService.registros$.subscribe((registros) => {
      this.registros = registros;
    });
  }

  ngOnDestroy(): void {
    this.registrosSub.unsubscribe();
  }

  onSubmit(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.registroService.agregarRegistro(this.formulario.value as Registro);
    this.formulario.reset({ aceptaTerminos: false });
  }
}
```

Puntos clave de este enfoque:
- **`ngOnInit()`** es el lugar correcto para suscribirse: el componente ya está inicializado y listo para recibir datos.
- `this.registroService.registros$.subscribe(callback)` ejecuta `callback` cada vez que el servicio emite un nuevo array (es decir, cada vez que se llama `agregarRegistro`).
- La suscripción se guarda en `registrosSub` para poder cancelarla después.
- **`ngOnDestroy()`** llama a `registrosSub.unsubscribe()`. Esto es obligatorio: si no te desuscribes, la suscripción sigue viva aunque el componente ya no exista, causando una fuga de memoria (*memory leak*) y posibles errores al intentar actualizar una vista destruida.

> ⚠️ **Imports necesarios en el componente:**
> - `OnInit`, `OnDestroy` e `inject` se importan de `@angular/core` (son interfaces/función, no directivas: no van en `imports: []`).
> - `Subscription` se importa de `rxjs`.
> - `Registro` (la interfaz) y `RegistroService` se importan desde el archivo del servicio (`./registro`) — tampoco van en `imports: []`, solo se inyecta el servicio.
> - `ReactiveFormsModule` sigue siendo necesario en `imports: []` porque el HTML usa `[formGroup]`/`formControlName` (ver [formularios-reactivos.md](./formularios-reactivos.md)).

---

## 4️⃣ Mostrar el array en el HTML

Como `registros` ahora es un array plano (no un Observable), la plantilla lo recorre igual que cualquier array normal, sin pipes:

```html
<tbody>
  @for (registro of registros; track registro.email) {
    <tr>
      <td>{{ registro.nombre }}</td>
      <td>{{ registro.email }}</td>
      <td>{{ registro.edad }}</td>
      <td>{{ registro.pais }}</td>
      <td>{{ registro.aceptaTerminos ? 'Sí' : 'No' }}</td>
      <td>{{ registro.comentarios }}</td>
    </tr>
  } @empty {
    <tr>
      <td colspan="6">Aún no hay registros.</td>
    </tr>
  }
</tbody>
```

---

## 5️⃣ Flujo completo

1. El usuario llena el formulario y presiona "Registrar".
2. `onSubmit()` llama a `registroService.agregarRegistro(valor)`.
3. El servicio hace `this.registrosSubject.next([...actuales, registro])`, emitiendo un nuevo array.
4. El callback registrado en `ngOnInit()` (`(registros) => { this.registros = registros; }`) se ejecuta automáticamente y actualiza la propiedad local `registros`.
5. Angular detecta el cambio en `registros` y repinta la tabla.

Si mañana se agrega otro componente (por ejemplo, `RegistroResumen`) que también inyecte `RegistroService`, se suscriba en su propio `ngOnInit()` y se desuscriba en `ngOnDestroy()`, mostrará siempre los mismos datos sincronizados, sin necesidad de pasar `@Input()` ni emitir eventos entre componentes padre-hijo.

---

## 6️⃣ Alternativa: `AsyncPipe` (sin suscripción manual)

Angular ofrece el pipe `async`, que hace exactamente lo mismo (`subscribe` + `unsubscribe`) pero de forma automática desde la plantilla, sin necesidad de `OnInit`/`OnDestroy` ni de una propiedad intermedia:

```html
@for (registro of (registros$ | async); track registro.email) { ... }
```

> ⚠️ **Import necesario para esta alternativa:** a diferencia de `@if`/`@for` (que no requieren import), el pipe **`async` sí lo requiere**: hay que importar `AsyncPipe` de `@angular/common` y agregarlo al arreglo `imports: []` del componente (`imports: [ReactiveFormsModule, AsyncPipe]`). Sin ese import, Angular no reconoce `| async` en la plantilla.

**Regla práctica:** usa suscripción manual (como en este ejemplo) cuando necesites ejecutar lógica adicional en TypeScript al recibir cada valor (validar, transformar, disparar otra acción). Usa `| async` cuando solo necesitas mostrar el dato en el HTML y prefieres que Angular gestione la desuscripción por ti.
