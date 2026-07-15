# Formularios Reactivos en Angular

Documentación de referencia sobre **HTML puro** para los elementos de formulario más comunes y su equivalente usando **Reactive Forms** de Angular (proyecto standalone, Angular 22).

---

## 1️⃣ HTML puro (sin Angular)

> ✅ **Imports:** esta sección es HTML plano, sin ningún binding de Angular. No requiere ningún `import` ni módulo.

Ejemplos básicos de los elementos, tal como se escriben en HTML plano.

### Input de texto
```html
<label for="nombre">Nombre</label>
<input type="text" id="nombre" name="nombre" placeholder="Escribe tu nombre" />
```

### Input numérico
```html
<label for="edad">Edad</label>
<input type="number" id="edad" name="edad" min="0" max="120" />
```

### Input de email
```html
<label for="email">Correo</label>
<input type="email" id="email" name="email" placeholder="correo@dominio.com" />
```

### Checkbox
```html
<label>
  <input type="checkbox" id="terminos" name="terminos" />
  Acepto los términos y condiciones
</label>
```

### Dropdown (select)
```html
<label for="pais">País</label>
<select id="pais" name="pais">
  <option value="">-- Selecciona --</option>
  <option value="EC">Ecuador</option>
  <option value="CO">Colombia</option>
  <option value="PE">Perú</option>
  <option value="MX">México</option>
</select>
```

### Textarea
```html
<label for="comentarios">Comentarios</label>
<textarea id="comentarios" name="comentarios" rows="4" placeholder="Escribe tus comentarios..."></textarea>
```

### Tabla
```html
<table border="1">
  <thead>
    <tr>
      <th>Nombre</th>
      <th>Email</th>
      <th>País</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Ana Torres</td>
      <td>ana@correo.com</td>
      <td>Ecuador</td>
    </tr>
    <tr>
      <td>Luis Pérez</td>
      <td>luis@correo.com</td>
      <td>Colombia</td>
    </tr>
  </tbody>
</table>
```

---

## 2️⃣ ¿Qué son los Reactive Forms?

Los **formularios reactivos** son un enfoque de Angular para construir formularios donde el **estado del formulario vive en el componente TypeScript** (no en el HTML como en los Template-Driven Forms). Cada campo se representa como un objeto `FormControl`, agrupado dentro de un `FormGroup`.

Ventajas principales:
- El formulario es un **objeto explícito e inmutable** que puedes inspeccionar, testear y manipular por código.
- Validaciones síncronas y asíncronas centralizadas.
- Fácil de reaccionar a cambios con `valueChanges` y `statusChanges`.
- Mejor para formularios dinámicos o complejos (listas, formularios anidados con `FormArray`).

### Piezas clave

| Clase | Descripción |
|---|---|
| `FormControl` | Representa un único campo (su valor, estado y validaciones). |
| `FormGroup` | Agrupa varios `FormControl` (o `FormGroup`/`FormArray`) bajo un mismo objeto. |
| `FormArray` | Agrupa una lista dinámica de controles (ej: agregar/quitar filas). |
| `FormBuilder` | Servicio de ayuda para crear `FormGroup`/`FormControl` con una sintaxis más corta. |
| `Validators` | Funciones de validación integradas (`required`, `email`, `minLength`, etc.). |

---

## 3️⃣ Configuración inicial

Como el proyecto usa **standalone components**, se importa `ReactiveFormsModule` directamente en el componente (no en un `NgModule`).

```ts
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-registro-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './registro-form.html',
})
export class RegistroForm { /* ... */ }
```

> ⚠️ **Import obligatorio:** `ReactiveFormsModule` (de `@angular/forms`) debe estar en el arreglo `imports: []` del componente. Sin él, directivas como `[formGroup]` y `formControlName` no son reconocidas y Angular lanza un error en tiempo de compilación/ejecución.
>
> ✅ **No requieren import:** `FormBuilder`, `FormGroup` y `Validators` se importan como clases normales de TypeScript (`import ... from '@angular/forms'`), pero **no** se agregan a `imports: []` — ese arreglo es solo para componentes, directivas y pipes usados en la plantilla HTML.
>
> ✅ **`@if` / `@for`:** la sintaxis de control de flujo usada en las plantillas (`@if`, `@for`, `@empty`) es parte del compilador de Angular desde la v17 y **no requiere ningún import** (a diferencia de las antiguas `*ngIf`/`*ngFor`, que sí necesitaban `CommonModule`).

---

## 4️⃣ Ejemplo completo: formulario de registro

Formulario con **input de texto, input numérico, email, checkbox, dropdown y textarea**, que al enviarse agrega el registro a una **tabla**.

> 📌 Esta es la versión conceptual del componente. La implementación real vive en [src/app/registro-form/](../src/app/registro-form/) y evolucionó para guardar los registros en un servicio (`RegistroService`) en lugar de un array local — ver [observables-servicio.md](./observables-servicio.md).

### `registro-form.ts`
```ts
import { Component } from '@angular/core';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';

interface Registro {
  nombre: string;
  email: string;
  edad: number;
  pais: string;
  aceptaTerminos: boolean;
  comentarios: string;
}

@Component({
  selector: 'app-registro-form',
  standalone: true,
  imports: [ReactiveFormsModule], // CommonModule no es necesario: @if/@for no lo requieren
  templateUrl: './registro-form.html',
})
export class RegistroForm {
  registros: Registro[] = [];

  // 1. Definición del formulario con FormBuilder
  formulario: FormGroup = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    edad: [null, [Validators.required, Validators.min(0), Validators.max(120)]],
    pais: ['', Validators.required],
    aceptaTerminos: [false, Validators.requiredTrue],
    comentarios: [''],
  });

  constructor(private fb: FormBuilder) {}

  // Getter de acceso rápido a los controles (útil en el HTML)
  get f() {
    return this.formulario.controls;
  }

  onSubmit(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched(); // muestra errores de todos los campos
      return;
    }

    this.registros.push(this.formulario.value as Registro);
    this.formulario.reset({ aceptaTerminos: false }); // limpia el formulario
  }
}
```

### `registro-form.html`
```html
<form [formGroup]="formulario" (ngSubmit)="onSubmit()">

  <!-- Input de texto -->
  <div>
    <label for="nombre">Nombre</label>
    <input type="text" id="nombre" formControlName="nombre" />
    @if (f['nombre'].touched && f['nombre'].invalid) {
      <small>
        @if (f['nombre'].errors?.['required']) { El nombre es obligatorio. }
        @if (f['nombre'].errors?.['minlength']) { Mínimo 3 caracteres. }
      </small>
    }
  </div>

  <!-- Input de email -->
  <div>
    <label for="email">Correo</label>
    <input type="email" id="email" formControlName="email" />
    @if (f['email'].touched && f['email'].invalid) {
      <small>Ingresa un correo válido.</small>
    }
  </div>

  <!-- Input numérico -->
  <div>
    <label for="edad">Edad</label>
    <input type="number" id="edad" formControlName="edad" />
    @if (f['edad'].touched && f['edad'].invalid) {
      <small>Edad inválida (0-120).</small>
    }
  </div>

  <!-- Dropdown -->
  <div>
    <label for="pais">País</label>
    <select id="pais" formControlName="pais">
      <option value="">-- Selecciona --</option>
      <option value="EC">Ecuador</option>
      <option value="CO">Colombia</option>
      <option value="PE">Perú</option>
      <option value="MX">México</option>
    </select>
    @if (f['pais'].touched && f['pais'].invalid) {
      <small>Selecciona un país.</small>
    }
  </div>

  <!-- Checkbox -->
  <div>
    <label>
      <input type="checkbox" formControlName="aceptaTerminos" />
      Acepto los términos y condiciones
    </label>
    @if (f['aceptaTerminos'].touched && f['aceptaTerminos'].invalid) {
      <small>Debes aceptar los términos.</small>
    }
  </div>

  <!-- Textarea -->
  <div>
    <label for="comentarios">Comentarios</label>
    <textarea id="comentarios" formControlName="comentarios" rows="4"></textarea>
  </div>

  <button type="submit">Registrar</button>
</form>

<!-- Tabla con los registros enviados -->
<table border="1">
  <thead>
    <tr>
      <th>Nombre</th>
      <th>Email</th>
      <th>Edad</th>
      <th>País</th>
      <th>Términos</th>
      <th>Comentarios</th>
    </tr>
  </thead>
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
</table>
```

---

## 5️⃣ Explicación paso a paso

1. **`FormBuilder` (`fb`)**: servicio inyectado en el constructor que simplifica la creación de `FormGroup`. `this.fb.group({...})` crea un grupo donde cada clave es un campo del formulario.

2. **Definición de cada control**: `campo: [valorInicial, validadores]`.
   ```ts
   nombre: ['', [Validators.required, Validators.minLength(3)]]
   ```
   El primer elemento es el valor por defecto; el segundo (opcional) es un validador o un array de validadores.

3. **`[formGroup]="formulario"`**: conecta el `<form>` del HTML con el `FormGroup` del componente.

4. **`formControlName="campo"`**: enlaza cada `<input>`, `<select>`, `<textarea>` o `<checkbox>` con su `FormControl` correspondiente dentro del grupo. Angular sincroniza automáticamente el valor del DOM con el valor del control.

5. **`(ngSubmit)="onSubmit()"`**: se ejecuta al enviar el formulario (equivalente a interceptar el evento `submit` del HTML nativo, sin recargar la página).

6. **Validación**:
   - `formulario.invalid` indica si el formulario completo tiene errores.
   - `f['campo'].errors` es un objeto con las validaciones que fallaron (ej: `{ required: true }`).
   - `touched` indica si el usuario interactuó con el campo (para no mostrar errores antes de tiempo).
   - `markAllAsTouched()` fuerza a mostrar los errores de todos los campos al intentar enviar un formulario inválido.

7. **Envío y reinicio**:
   ```ts
   this.registros.push(this.formulario.value as Registro);
   this.formulario.reset({ aceptaTerminos: false });
   ```
   `formulario.value` devuelve un objeto plano con los valores actuales de todos los controles. `reset()` limpia el formulario a sus valores iniciales.

8. **Tabla dinámica**: el `@for` (nueva sintaxis de control de flujo de Angular) recorre `registros` y pinta una fila por cada uno; `@empty` muestra un mensaje si la lista está vacía.

---

## 6️⃣ Otros métodos útiles de Reactive Forms

### `valueChanges`
Permite reaccionar cada vez que cambia el valor de un control o del formulario.
```ts
this.formulario.get('pais')?.valueChanges.subscribe(valor => {
  console.log('País seleccionado:', valor);
});
```

### `patchValue()` vs `setValue()`
```ts
// patchValue: actualiza solo algunos campos
this.formulario.patchValue({ nombre: 'Ana' });

// setValue: requiere TODOS los campos del grupo
this.formulario.setValue({
  nombre: 'Ana', email: 'ana@correo.com', edad: 25,
  pais: 'EC', aceptaTerminos: true, comentarios: '',
});
```

### `disable()` / `enable()`
Deshabilita o habilita un control (no se envía en `formulario.value` mientras está deshabilitado).
```ts
this.formulario.get('email')?.disable();
```

### `FormArray` (formularios dinámicos)
Útil para listas de campos que el usuario puede agregar/quitar (ej: varios teléfonos).
```ts
telefonos = this.fb.array([this.fb.control('')]);

agregarTelefono() {
  this.telefonos.push(this.fb.control(''));
}
```

> ✅ **Imports de esta sección:** `valueChanges`, `patchValue`, `setValue`, `disable`/`enable` y `FormArray` son todos parte de `@angular/forms` (ya importado con `ReactiveFormsModule`/`FormBuilder`). No requieren ningún import adicional ni entradas nuevas en `imports: []`.
