import { Component, computed, forwardRef, input, output, signal } from '@angular/core';
import { NgStyle } from '@angular/common';
import { NG_VALUE_ACCESSOR, ControlValueAccessor } from '@angular/forms';

/** Contador global para generar un `name` único por instancia cuando el modo es 'single'. */
let contadorInstancias = 0;

/** Una opción seleccionable dentro del grupo de checkboxes. */
export interface OpcionCheckbox {
  id: string | number;
  etiqueta: string;
  deshabilitada?: boolean;
}

/**
 * Componente MEDIO.
 *
 * Grupo de checkboxes reutilizable con tres capacidades que le dan complejidad
 * media respecto al badge:
 *  1. Dos modos de selección: 'single' (como un radio-group hecho con checkboxes)
 *     y 'multiple' (selección libre de varias opciones).
 *  2. Tres modos de distribución visual: vertical, horizontal y grid (con número
 *     de columnas configurable vía CSS custom property).
 *  3. Implementa `ControlValueAccessor`, por lo que puede usarse tanto con
 *     `[(ngModel)]` como dentro de un `FormGroup` reactivo, igual que un
 *     `<input>` nativo.
 *
 * Inspirado en el componente x-checkbox de gallery-lib-v2 (modos single/binary/
 * multiple/grid), reescrito sin ngx-formly ni PrimeNG.
 */
@Component({
  selector: 'app-checkbox-group',
  imports: [NgStyle],
  templateUrl: './checkbox-group.html',
  styleUrl: './checkbox-group.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CheckboxGroup),
      multi: true,
    },
  ],
})
export class CheckboxGroup implements ControlValueAccessor {
  /** Lista de opciones disponibles para marcar. */
  opciones = input.required<OpcionCheckbox[]>();

  /** 'single' permite como máximo una opción marcada; 'multiple' permite varias. */
  modo = input<'single' | 'multiple'>('multiple');

  /** Distribución visual de las opciones. */
  disposicion = input<'vertical' | 'horizontal' | 'grid'>('vertical');

  /** Número de columnas cuando `disposicion` es 'grid'. */
  columnas = input(2);

  /** Emite la lista de ids seleccionados cada vez que cambia la selección. */
  cambio = output<Array<string | number>>();

  /** Nombre único para agrupar los `<input type="radio">` cuando `modo` es 'single'. */
  protected readonly nombreGrupo = `checkbox-group-${contadorInstancias++}`;

  /** Conjunto de ids actualmente seleccionados (estado interno reactivo). */
  private seleccionados = signal<Set<string | number>>(new Set());

  /** Deshabilita todo el grupo; puede venir del formulario (setDisabledState) o quedar en false por defecto. */
  protected deshabilitadoPorFormulario = signal(false);

  /** Estilo del contenedor cuando `disposicion` es 'grid': define las columnas vía CSS. */
  protected estiloGrid = computed(() =>
    this.disposicion() === 'grid' ? { 'grid-template-columns': `repeat(${this.columnas()}, minmax(0, 1fr))` } : null
  );

  /** Callback registrado por Angular Forms para notificar cambios de valor. */
  private onChange: (valor: Array<string | number>) => void = () => {};

  /** Callback registrado por Angular Forms para notificar que el control fue "tocado". */
  protected onTouched: () => void = () => {};

  /**
   * Indica si una opción está actualmente marcada.
   * Se usa en la plantilla para pintar el estado `checked` de cada `<input>`.
   */
  protected estaSeleccionado(id: string | number): boolean {
    return this.seleccionados().has(id);
  }

  /**
   * Alterna el estado de una opción al hacer click/click de teclado sobre ella.
   * En modo 'single' cualquier selección reemplaza a la anterior (comportamiento
   * de radio-group); en modo 'multiple' cada opción se marca/desmarca de forma
   * independiente. Al final notifica el cambio tanto al formulario (onChange)
   * como a quien esté escuchando el output `cambio`.
   */
  protected alternar(opcion: OpcionCheckbox): void {
    if (this.deshabilitadoPorFormulario() || opcion.deshabilitada) {
      return;
    }

    const actual = new Set(this.seleccionados());

    if (this.modo() === 'single') {
      const yaEstabaMarcada = actual.has(opcion.id);
      actual.clear();
      if (!yaEstabaMarcada) {
        actual.add(opcion.id);
      }
    } else if (actual.has(opcion.id)) {
      actual.delete(opcion.id);
    } else {
      actual.add(opcion.id);
    }

    this.seleccionados.set(actual);
    this.notificarCambio();
  }

  /** Marca todas las opciones habilitadas de una sola vez (solo tiene sentido en modo 'multiple'). */
  protected seleccionarTodo(): void {
    const habilitadas = this.opciones()
      .filter((opcion) => !opcion.deshabilitada)
      .map((opcion) => opcion.id);
    this.seleccionados.set(new Set(habilitadas));
    this.notificarCambio();
  }

  /** Limpia por completo la selección actual. */
  protected limpiarSeleccion(): void {
    this.seleccionados.set(new Set());
    this.notificarCambio();
  }

  /** Propaga el valor actual hacia el formulario padre y hacia el output público `cambio`. */
  private notificarCambio(): void {
    const valor = Array.from(this.seleccionados());
    this.onChange(valor);
    this.cambio.emit(valor);
  }

  /**
   * ControlValueAccessor: Angular llama a este método para escribir un valor
   * externo (por ejemplo, `formControl.setValue([...])`) dentro del componente.
   */
  writeValue(valor: Array<string | number> | null): void {
    this.seleccionados.set(new Set(valor ?? []));
  }

  /** ControlValueAccessor: registra la función a invocar cuando cambia el valor. */
  registerOnChange(fn: (valor: Array<string | number>) => void): void {
    this.onChange = fn;
  }

  /** ControlValueAccessor: registra la función a invocar cuando el control pierde el foco. */
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  /** ControlValueAccessor: habilita/deshabilita el grupo cuando el FormControl asociado cambia de estado. */
  setDisabledState(deshabilitado: boolean): void {
    this.deshabilitadoPorFormulario.set(deshabilitado);
  }
}
