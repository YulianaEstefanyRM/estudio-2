import { Component, TemplateRef, computed, input, output, signal } from '@angular/core';
import { JsonPipe, NgTemplateOutlet } from '@angular/common';
import { Badge } from '../badge/badge';

/** Describe una columna de la tabla: qué campo muestra y cómo debe comportarse. */
export interface ColumnaTabla<T> {
  campo: keyof T & string;
  encabezado: string;
  ordenable?: boolean;
  filtrable?: boolean;
  /** 'estado' renderiza la celda con el componente Badge en vez de texto plano. */
  tipo?: 'texto' | 'numero' | 'fecha' | 'estado';
  /** Si es false, la columna nunca entra en modo edición aunque la tabla sea editable. */
  editable?: boolean;
}

type Direccion = 'asc' | 'desc';

/**
 * Componente COMPLEJO.
 *
 * Tabla de datos genérica con las funcionalidades típicas de un data-grid,
 * construida enteramente con Angular signals + HTML + CSS (sin PrimeNG ni
 * ningún otro paquete de UI):
 *  - Búsqueda global sobre las columnas marcadas como `filtrable`.
 *  - Orden ascendente/descendente por columna (`ordenable`).
 *  - Paginación con tamaño de página configurable.
 *  - Selección de filas (individual y "seleccionar todo" en la página actual).
 *  - Expansión de fila para mostrar detalle (vía `ng-template` proyectada).
 *  - Edición inline de una fila a la vez, con guardar/cancelar.
 *  - Reutiliza el componente `Badge` (el componente "simple") para pintar
 *    columnas de tipo 'estado', demostrando composición entre componentes.
 *
 * Inspirado en el componente x-table de gallery-lib-v2 (basado en p-table de
 * PrimeNG), reescrito desde cero sobre un <table> nativo.
 */
@Component({
  selector: 'app-data-table',
  imports: [NgTemplateOutlet, JsonPipe, Badge],
  templateUrl: './data-table.html',
  styleUrl: './data-table.css',
})
export class DataTable<T extends Record<string, any>> {
  /** Definición de columnas a renderizar, en el orden en que deben aparecer. */
  columnas = input.required<ColumnaTabla<T>[]>();

  /** Filas completas (sin paginar ni filtrar) que administra la tabla. */
  datos = input.required<T[]>();

  /** Función para obtener un identificador único de fila; por defecto usa `fila.id`. */
  obtenerId = input<(fila: T) => string | number>((fila: T) => fila['id']);

  /** Tamaños de página que el usuario puede elegir. */
  tamanosPagina = input<number[]>([5, 10, 20]);

  /** Habilita la columna de checkboxes de selección. */
  seleccionable = input(false);

  /** Habilita la columna para expandir/contraer el detalle de cada fila. */
  expandible = input(false);

  /** Habilita edición inline por fila. */
  editable = input(false);

  /** Plantilla opcional para renderizar el contenido de una fila expandida. */
  plantillaDetalle = input<TemplateRef<{ $implicit: T }> | null>(null);

  /** Se emite cada vez que cambia el conjunto de filas seleccionadas. */
  seleccionCambio = output<T[]>();

  /** Se emite cuando el usuario confirma la edición de una fila. */
  filaGuardada = output<T>();

  /** Texto de búsqueda global actual. */
  protected terminoBusqueda = signal('');

  /** Campo por el que se está ordenando actualmente (null = sin orden). */
  protected columnaOrden = signal<string | null>(null);

  /** Dirección del orden actual. */
  protected direccionOrden = signal<Direccion>('asc');

  /** Página actualmente visible (1-indexada). */
  protected paginaActual = signal(1);

  /** Cantidad de filas por página. */
  protected tamanoPagina = signal(10);

  /** Ids de las filas seleccionadas. */
  protected idsSeleccionados = signal<Set<string | number>>(new Set());

  /** Ids de las filas actualmente expandidas. */
  protected idsExpandidos = signal<Set<string | number>>(new Set());

  /** Id de la fila que está en modo edición (null = ninguna). */
  protected idEnEdicion = signal<string | number | null>(null);

  /** Copia editable de la fila en edición; se descarta al cancelar y se aplica al guardar. */
  protected borrador = signal<Partial<T>>({});

  /**
   * Filas que superan el filtro de búsqueda global. Compara el texto ingresado
   * (case-insensitive) contra el valor de cada columna marcada como `filtrable`.
   */
  protected datosFiltrados = computed<T[]>(() => {
    const termino = this.terminoBusqueda().trim().toLowerCase();
    if (!termino) {
      return this.datos();
    }

    const columnasFiltrables = this.columnas().filter((columna) => columna.filtrable);
    return this.datos().filter((fila) =>
      columnasFiltrables.some((columna) => String(fila[columna.campo] ?? '').toLowerCase().includes(termino))
    );
  });

  /** Filas filtradas y ordenadas según `columnaOrden`/`direccionOrden`. */
  protected datosOrdenados = computed<T[]>(() => {
    const campo = this.columnaOrden();
    if (!campo) {
      return this.datosFiltrados();
    }

    const factor = this.direccionOrden() === 'asc' ? 1 : -1;
    return [...this.datosFiltrados()].sort((a, b) => {
      const valorA = a[campo];
      const valorB = b[campo];
      if (valorA == null && valorB == null) return 0;
      if (valorA == null) return -1 * factor;
      if (valorB == null) return 1 * factor;
      return valorA > valorB ? factor : valorA < valorB ? -factor : 0;
    });
  });

  /** Número total de páginas disponibles según los datos ya filtrados. */
  protected totalPaginas = computed(() => Math.max(1, Math.ceil(this.datosOrdenados().length / this.tamanoPagina())));

  /** Porción de filas visibles en la página actual. */
  protected datosPagina = computed<T[]>(() => {
    const inicio = (this.paginaActual() - 1) * this.tamanoPagina();
    return this.datosOrdenados().slice(inicio, inicio + this.tamanoPagina());
  });

  /** Indica si todas las filas visibles en la página actual están seleccionadas. */
  protected todasSeleccionadasEnPagina = computed(() => {
    const pagina = this.datosPagina();
    return pagina.length > 0 && pagina.every((fila) => this.idsSeleccionados().has(this.obtenerId()(fila)));
  });

  /** Cuántas columnas "extra" (selección/expansión/acciones) hay antes de las columnas de datos, para el colspan del detalle. */
  protected columnasTotales = computed(
    () => this.columnas().length + Number(this.seleccionable()) + Number(this.expandible()) + Number(this.editable())
  );

  constructor() {
    this.tamanoPagina.set(this.tamanosPagina()[0] ?? 10);
  }

  /**
   * Actualiza el término de búsqueda global a partir del `<input>` de filtro
   * y regresa a la primera página, ya que el conjunto de resultados cambia.
   */
  protected onBusquedaCambio(valor: string): void {
    this.terminoBusqueda.set(valor);
    this.paginaActual.set(1);
  }

  /**
   * Cicla el orden de una columna: sin-orden -> ascendente -> descendente -> sin-orden.
   * Cambiar de columna reinicia el ciclo en ascendente para la nueva columna.
   */
  protected alternarOrden(columna: ColumnaTabla<T>): void {
    if (!columna.ordenable) {
      return;
    }

    if (this.columnaOrden() !== columna.campo) {
      this.columnaOrden.set(columna.campo);
      this.direccionOrden.set('asc');
    } else if (this.direccionOrden() === 'asc') {
      this.direccionOrden.set('desc');
    } else {
      this.columnaOrden.set(null);
    }
  }

  /** Devuelve el ícono a mostrar en el encabezado según el estado de orden de esa columna. */
  protected obtenerIconoOrden(columna: ColumnaTabla<T>): string {
    if (!columna.ordenable) return '';
    if (this.columnaOrden() !== columna.campo) return '↕';
    return this.direccionOrden() === 'asc' ? '↑' : '↓';
  }

  /** Cambia de página, respetando los límites [1, totalPaginas]. */
  protected irAPagina(numero: number): void {
    this.paginaActual.set(Math.min(Math.max(1, numero), this.totalPaginas()));
  }

  /** Cambia el tamaño de página elegido y vuelve a la primera página para no perder contexto. */
  protected cambiarTamanoPagina(tamano: number): void {
    this.tamanoPagina.set(tamano);
    this.paginaActual.set(1);
  }

  /** Indica si una fila puntual está seleccionada. */
  protected estaSeleccionada(fila: T): boolean {
    return this.idsSeleccionados().has(this.obtenerId()(fila));
  }

  /** Marca/desmarca una fila y notifica el nuevo conjunto de filas seleccionadas. */
  protected alternarSeleccionFila(fila: T): void {
    const id = this.obtenerId()(fila);
    const actual = new Set(this.idsSeleccionados());
    actual.has(id) ? actual.delete(id) : actual.add(id);
    this.idsSeleccionados.set(actual);
    this.emitirSeleccion();
  }

  /** Selecciona o deselecciona todas las filas de la página visible actual. */
  protected alternarSeleccionPagina(): void {
    const actual = new Set(this.idsSeleccionados());
    const marcarTodas = !this.todasSeleccionadasEnPagina();

    for (const fila of this.datosPagina()) {
      const id = this.obtenerId()(fila);
      marcarTodas ? actual.add(id) : actual.delete(id);
    }

    this.idsSeleccionados.set(actual);
    this.emitirSeleccion();
  }

  /** Traduce los ids seleccionados a las filas completas y las emite hacia el padre. */
  private emitirSeleccion(): void {
    const seleccionadas = this.datos().filter((fila) => this.idsSeleccionados().has(this.obtenerId()(fila)));
    this.seleccionCambio.emit(seleccionadas);
  }

  /** Indica si una fila está actualmente expandida. */
  protected estaExpandida(fila: T): boolean {
    return this.idsExpandidos().has(this.obtenerId()(fila));
  }

  /** Expande o contrae el detalle de una fila. */
  protected alternarExpansion(fila: T): void {
    const id = this.obtenerId()(fila);
    const actual = new Set(this.idsExpandidos());
    actual.has(id) ? actual.delete(id) : actual.add(id);
    this.idsExpandidos.set(actual);
  }

  /** Indica si la fila dada es la que está actualmente en modo edición. */
  protected estaEnEdicion(fila: T): boolean {
    return this.idEnEdicion() === this.obtenerId()(fila);
  }

  /** Entra en modo edición para la fila indicada, partiendo de una copia de sus valores actuales. */
  protected iniciarEdicion(fila: T): void {
    this.idEnEdicion.set(this.obtenerId()(fila));
    this.borrador.set({ ...fila });
  }

  /** Actualiza un campo del borrador mientras el usuario escribe en la celda editable. */
  protected actualizarBorrador(campo: keyof T & string, valor: string): void {
    this.borrador.update((actual) => ({ ...actual, [campo]: valor }));
  }

  /** Aplica los cambios del borrador sobre la fila real, sale de edición y notifica al padre. */
  protected guardarEdicion(fila: T): void {
    const filaActualizada = { ...fila, ...this.borrador() } as T;
    this.idEnEdicion.set(null);
    this.borrador.set({});
    this.filaGuardada.emit(filaActualizada);
  }

  /** Descarta los cambios del borrador y sale de modo edición sin notificar al padre. */
  protected cancelarEdicion(): void {
    this.idEnEdicion.set(null);
    this.borrador.set({});
  }

  /** Formatea el valor de una celda para mostrarlo en modo lectura según el tipo de columna. */
  protected obtenerValorCelda(fila: T, columna: ColumnaTabla<T>): string {
    const valor = fila[columna.campo];
    if (valor == null) return '';
    if (columna.tipo === 'fecha' && valor) {
      return new Date(valor).toLocaleDateString();
    }
    return String(valor);
  }
}
