import { Component, computed, input } from '@angular/core';

/** Configuración visual asociada a un estado: clase CSS, ícono y etiqueta por defecto. */
interface EstiloBadge {
  claseCss: string;
  etiquetaPorDefecto: string;
  icono: string;
}

/**
 * Mapa de configuración visual por cada estado soportado.
 * Centraliza clase CSS, ícono y etiqueta en un solo lugar para no repetir
 * la lógica de mapeo estado -> estilo dentro de la plantilla.
 */
const ESTILOS_POR_ESTADO: Record<string, EstiloBadge> = {
  pendiente: { claseCss: 'badge--warning', etiquetaPorDefecto: 'Pendiente', icono: '⏳' },
  aplicado: { claseCss: 'badge--success', etiquetaPorDefecto: 'Aplicado', icono: '✓' },
  error: { claseCss: 'badge--danger', etiquetaPorDefecto: 'Error', icono: '✕' },
  activo: { claseCss: 'badge--success', etiquetaPorDefecto: 'Activo', icono: '✓' },
  inactivo: { claseCss: 'badge--danger', etiquetaPorDefecto: 'Inactivo', icono: '✕' },
  valido: { claseCss: 'badge--success', etiquetaPorDefecto: 'Válido', icono: '✓' },
  expirado: { claseCss: 'badge--danger', etiquetaPorDefecto: 'Expirado', icono: '⏱' },
  info: { claseCss: 'badge--info', etiquetaPorDefecto: 'Info', icono: 'ℹ' },
  neutro: { claseCss: 'badge--neutro', etiquetaPorDefecto: 'N/A', icono: '' },
};

/**
 * Componente SIMPLE.
 *
 * Chip de estado ("badge") puramente presentacional: recibe un estado (string)
 * y muestra un color, ícono y texto asociados. No tiene lógica de negocio ni
 * estado interno propio, solo deriva su apariencia a partir de los inputs.
 *
 * Inspirado en el componente x-badge de gallery-lib-v2, reescrito desde cero
 * sin ngx-formly ni PrimeNG: solo Angular, HTML y CSS.
 */
@Component({
  selector: 'app-badge',
  templateUrl: './badge.html',
  styleUrl: './badge.css',
})
export class Badge {
  /** Estado que determina color, ícono y texto por defecto del badge (ej: 'activo', 'error'). */
  status = input.required<string>();

  /** Texto opcional que sobrescribe la etiqueta por defecto asociada al estado. */
  label = input<string>();

  /** Oculta el ícono aunque el estado tenga uno configurado. */
  hideIcon = input(false);

  /**
   * Calcula la configuración visual (clase, ícono, etiqueta) para el estado actual.
   * Es un `computed`, así que solo se vuelve a evaluar cuando cambia `status`.
   * Si el estado recibido no está mapeado, cae en el estilo "neutro" por defecto.
   */
  protected estilo = computed<EstiloBadge>(
    () => ESTILOS_POR_ESTADO[this.status().toLowerCase()] ?? ESTILOS_POR_ESTADO['neutro']
  );

  /**
   * Devuelve el texto final a mostrar en el badge: el `label` recibido por input
   * si fue provisto, o en su defecto la etiqueta por defecto configurada para el estado.
   */
  protected obtenerEtiqueta(): string {
    return this.label() ?? this.estilo().etiquetaPorDefecto;
  }
}
