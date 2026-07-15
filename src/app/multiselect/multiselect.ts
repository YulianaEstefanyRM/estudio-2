import {
  Component,
  ElementRef,
  HostListener,
  computed,
  forwardRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, ControlValueAccessor } from '@angular/forms';

/** Una opción seleccionable dentro del panel del multiselect. */
export interface OpcionMultiselect {
  id: string | number;
  etiqueta: string;
  deshabilitada?: boolean;
}

/**
 * Combo de selección múltiple con panel desplegable propio (sin `<select>`
 * nativo), construido enteramente con Angular signals + HTML + CSS.
 *
 * Funcionalidades:
 *  - Muestra las opciones elegidas como "chips" removibles dentro del control.
 *  - Panel desplegable con buscador para filtrar opciones por texto.
 *  - Acciones masivas: seleccionar todo / limpiar selección.
 *  - Cierra el panel al hacer click fuera del componente o al presionar Escape
 *    (`@HostListener` sobre `document`).
 *  - Implementa `ControlValueAccessor` para integrarse con formularios.
 *
 * Inspirado en el componente x-multiselect de gallery-lib-v2 (basado en
 * p-multiSelect de PrimeNG), reescrito desde cero sin esa dependencia.
 */
@Component({
  selector: 'app-multiselect',
  templateUrl: './multiselect.html',
  styleUrl: './multiselect.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => Multiselect),
      multi: true,
    },
  ],
})
export class Multiselect implements ControlValueAccessor {
  /** Referencia al elemento raíz del componente, usada para detectar clicks fuera de él. */
  private elementRef = inject(ElementRef<HTMLElement>);

  /** Lista completa de opciones disponibles. */
  opciones = input.required<OpcionMultiselect[]>();

  /** Texto mostrado cuando no hay ninguna opción seleccionada. */
  placeholder = input('Selecciona...');

  /** Muestra u oculta el buscador dentro del panel. */
  filtro = input(true);

  /** Muestra u oculta los botones "Seleccionar todo" / "Limpiar". */
  mostrarAccionesMasivas = input(true);

  /** Emite la lista de ids seleccionados cada vez que cambia la selección. */
  cambio = output<Array<string | number>>();

  /** Indica si el panel desplegable está actualmente abierto. */
  protected abierto = signal(false);

  /** Texto de búsqueda escrito en el buscador del panel. */
  protected terminoBusqueda = signal('');

  /** Conjunto de ids actualmente seleccionados. */
  private idsSeleccionados = signal<Set<string | number>>(new Set());

  /** Deshabilitado a nivel de formulario, seteado por Angular Forms vía setDisabledState. */
  protected deshabilitadoPorFormulario = signal(false);

  /** Opciones que coinciden con el término de búsqueda actual (o todas si está vacío). */
  protected opcionesFiltradas = computed<OpcionMultiselect[]>(() => {
    const termino = this.terminoBusqueda().trim().toLowerCase();
    if (!termino) {
      return this.opciones();
    }
    return this.opciones().filter((opcion) => opcion.etiqueta.toLowerCase().includes(termino));
  });

  /** Objetos completos (no solo ids) de las opciones seleccionadas, para pintar los chips. */
  protected opcionesSeleccionadas = computed<OpcionMultiselect[]>(() =>
    this.opciones().filter((opcion) => this.idsSeleccionados().has(opcion.id))
  );

  /** true cuando todas las opciones habilitadas están seleccionadas (deshabilita el botón "Seleccionar todo"). */
  protected todasSeleccionadas = computed(() => {
    const habilitadas = this.opciones().filter((opcion) => !opcion.deshabilitada);
    return habilitadas.length > 0 && habilitadas.every((opcion) => this.idsSeleccionados().has(opcion.id));
  });

  /** Callback registrado por Angular Forms para notificar cambios de valor. */
  private onChange: (valor: Array<string | number>) => void = () => {};

  /** Callback registrado por Angular Forms para notificar que el control fue "tocado". */
  private onTouched: () => void = () => {};

  /** Cierra el panel si el usuario hace click en cualquier punto fuera del componente. */
  @HostListener('document:click', ['$event'])
  protected onClickDocumento(evento: MouseEvent): void {
    if (this.abierto() && !this.elementRef.nativeElement.contains(evento.target as Node)) {
      this.cerrarPanel();
    }
  }

  /** Cierra el panel al presionar Escape, sin importar qué elemento tenga el foco. */
  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (this.abierto()) {
      this.cerrarPanel();
    }
  }

  /** Abre o cierra el panel desplegable al hacer click sobre el control principal. */
  protected alternarPanel(): void {
    if (this.deshabilitadoPorFormulario()) {
      return;
    }
    this.abierto() ? this.cerrarPanel() : this.abrirPanel();
  }

  /** Abre el panel desplegable. */
  protected abrirPanel(): void {
    this.abierto.set(true);
  }

  /** Cierra el panel, limpia el término de búsqueda y marca el control como "tocado". */
  protected cerrarPanel(): void {
    this.abierto.set(false);
    this.terminoBusqueda.set('');
    this.onTouched();
  }

  /** Actualiza el término de búsqueda a partir del `<input>` de filtro del panel. */
  protected onBusquedaCambio(valor: string): void {
    this.terminoBusqueda.set(valor);
  }

  /** Indica si una opción puntual está actualmente seleccionada. */
  protected estaSeleccionado(id: string | number): boolean {
    return this.idsSeleccionados().has(id);
  }

  /** Marca/desmarca una opción del panel y notifica el cambio. */
  protected alternarOpcion(opcion: OpcionMultiselect): void {
    if (opcion.deshabilitada) {
      return;
    }
    const actual = new Set(this.idsSeleccionados());
    actual.has(opcion.id) ? actual.delete(opcion.id) : actual.add(opcion.id);
    this.idsSeleccionados.set(actual);
    this.notificarCambio();
  }

  /** Quita una opción seleccionada directamente desde su chip, sin necesidad de abrir el panel. */
  protected quitarChip(id: string | number, evento: MouseEvent): void {
    evento.stopPropagation();
    const actual = new Set(this.idsSeleccionados());
    actual.delete(id);
    this.idsSeleccionados.set(actual);
    this.notificarCambio();
  }

  /** Selecciona todas las opciones habilitadas de una sola vez. */
  protected seleccionarTodo(evento: MouseEvent): void {
    evento.stopPropagation();
    const habilitadas = this.opciones().filter((opcion) => !opcion.deshabilitada).map((opcion) => opcion.id);
    this.idsSeleccionados.set(new Set(habilitadas));
    this.notificarCambio();
  }

  /** Limpia por completo la selección actual. */
  protected limpiarSeleccion(evento: MouseEvent): void {
    evento.stopPropagation();
    this.idsSeleccionados.set(new Set());
    this.notificarCambio();
  }

  /** Propaga el valor actual hacia el formulario padre y hacia el output público `cambio`. */
  private notificarCambio(): void {
    const valor = Array.from(this.idsSeleccionados());
    this.onChange(valor);
    this.cambio.emit(valor);
  }

  /** ControlValueAccessor: Angular llama a este método para escribir un valor externo en el componente. */
  writeValue(valor: Array<string | number> | null): void {
    this.idsSeleccionados.set(new Set(valor ?? []));
  }

  /** ControlValueAccessor: registra la función a invocar cuando cambia el valor. */
  registerOnChange(fn: (valor: Array<string | number>) => void): void {
    this.onChange = fn;
  }

  /** ControlValueAccessor: registra la función a invocar cuando el control pierde el foco. */
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  /** ControlValueAccessor: habilita/deshabilita el componente y cierra el panel si se deshabilita. */
  setDisabledState(deshabilitado: boolean): void {
    this.deshabilitadoPorFormulario.set(deshabilitado);
    if (deshabilitado) {
      this.cerrarPanel();
    }
  }
}
