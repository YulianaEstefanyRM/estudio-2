import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Badge } from './badge/badge';
import { CheckboxGroup, OpcionCheckbox } from './checkbox-group/checkbox-group';
import { ColumnaTabla, DataTable } from './data-table/data-table';
import { TextInput } from './text-input/text-input';
import { Multiselect, OpcionMultiselect } from './multiselect/multiselect';

/** Modelo de datos de ejemplo usado para poblar la data-table de la demo. */
interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  rol: string;
  estado: string;
  fechaIngreso: string;
}

/**
 * Componente raíz: sirve como página de demostración de los cinco componentes
 * construidos para este repaso (badge, checkbox-group, data-table, text-input
 * y multiselect).
 */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Badge, CheckboxGroup, DataTable, TextInput, Multiselect],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('estudio');

  /** Estados de ejemplo para mostrar las distintas variantes visuales del badge. */
  protected readonly estadosDemo = [
    'activo',
    'inactivo',
    'pendiente',
    'error',
    'valido',
    'expirado',
    'info',
  ];

  /** Opciones de ejemplo para el componente checkbox-group. */
  protected readonly permisos: OpcionCheckbox[] = [
    { id: 'lectura', etiqueta: 'Lectura' },
    { id: 'escritura', etiqueta: 'Escritura' },
    { id: 'eliminacion', etiqueta: 'Eliminación' },
    { id: 'administracion', etiqueta: 'Administración', deshabilitada: true },
  ];

  /** Últimos permisos seleccionados en el checkbox-group, para mostrar feedback en pantalla. */
  protected readonly permisosSeleccionados = signal<Array<string | number>>([]);

  /** Definición de columnas para la data-table de ejemplo. */
  protected readonly columnasUsuarios: ColumnaTabla<Usuario>[] = [
    { campo: 'nombre', encabezado: 'Nombre', ordenable: true, filtrable: true },
    { campo: 'correo', encabezado: 'Correo', ordenable: true, filtrable: true },
    { campo: 'rol', encabezado: 'Rol', ordenable: true, filtrable: true },
    { campo: 'estado', encabezado: 'Estado', ordenable: true, tipo: 'estado', editable: false },
    { campo: 'fechaIngreso', encabezado: 'Ingreso', ordenable: true, tipo: 'fecha' },
  ];

  /** Filas de ejemplo para la data-table. */
  protected readonly usuarios = signal<Usuario[]>([
    { id: 1, nombre: 'Ana Torres', correo: 'ana.torres@mail.com', rol: 'Administradora', estado: 'activo', fechaIngreso: '2022-03-14' },
    { id: 2, nombre: 'Luis Pérez', correo: 'luis.perez@mail.com', rol: 'Editor', estado: 'pendiente', fechaIngreso: '2023-07-01' },
    { id: 3, nombre: 'María Gómez', correo: 'maria.gomez@mail.com', rol: 'Lector', estado: 'inactivo', fechaIngreso: '2021-11-20' },
    { id: 4, nombre: 'Carlos Ruiz', correo: 'carlos.ruiz@mail.com', rol: 'Editor', estado: 'error', fechaIngreso: '2024-01-09' },
    { id: 5, nombre: 'Sofía Díaz', correo: 'sofia.diaz@mail.com', rol: 'Lector', estado: 'activo', fechaIngreso: '2020-05-30' },
    { id: 6, nombre: 'Jorge León', correo: 'jorge.leon@mail.com', rol: 'Administrador', estado: 'valido', fechaIngreso: '2019-09-18' },
    { id: 7, nombre: 'Elena Ríos', correo: 'elena.rios@mail.com', rol: 'Editor', estado: 'expirado', fechaIngreso: '2018-02-02' },
  ]);

  /** Valor de ejemplo capturado desde el text-input de nombre. */
  protected readonly nombreDemo = signal('');

  /** Valor de ejemplo capturado desde el text-input de correo. */
  protected readonly correoDemo = signal('');

  /** Valor de ejemplo capturado desde el text-input de contraseña. */
  protected readonly passwordDemo = signal('');

  /** Opciones de ejemplo para el multiselect. */
  protected readonly habilidades: OpcionMultiselect[] = [
    { id: 'angular', etiqueta: 'Angular' },
    { id: 'typescript', etiqueta: 'TypeScript' },
    { id: 'rxjs', etiqueta: 'RxJS' },
    { id: 'css', etiqueta: 'CSS' },
    { id: 'testing', etiqueta: 'Testing', deshabilitada: true },
  ];

  /** Últimas habilidades seleccionadas en el multiselect, para mostrar feedback en pantalla. */
  protected readonly habilidadesSeleccionadas = signal<Array<string | number>>([]);

  /** Maneja el evento `cambio` emitido por el checkbox-group de permisos. */
  protected onPermisosCambio(seleccion: Array<string | number>): void {
    this.permisosSeleccionados.set(seleccion);
  }

  /** Maneja el evento `cambio` emitido por el multiselect de habilidades. */
  protected onHabilidadesCambio(seleccion: Array<string | number>): void {
    this.habilidadesSeleccionadas.set(seleccion);
  }

  /** Maneja el evento `filaGuardada` emitido por la data-table al confirmar una edición inline. */
  protected onUsuarioGuardado(usuarioEditado: Usuario): void {
    this.usuarios.update((lista) =>
      lista.map((usuario) => (usuario.id === usuarioEditado.id ? usuarioEditado : usuario))
    );
  }
}
