import { Component, computed, forwardRef, input, output, signal } from '@angular/core';
import { NG_VALUE_ACCESSOR, ControlValueAccessor } from '@angular/forms';

/** Tipos de campo soportados: determinan el `type` nativo y su comportamiento asociado. */
export type TipoTextInput = 'text' | 'number' | 'email' | 'password';

/**
 * Campo de texto reutilizable con soporte para distintos tipos (text/number/
 * email/password), ícono a la izquierda, contador de caracteres, mensaje de
 * ayuda/error y botón para revelar contraseñas.
 *
 * Implementa `ControlValueAccessor`, por lo que puede usarse tanto con
 * `[(ngModel)]` como dentro de un `FormGroup` reactivo, igual que un
 * `<input>` nativo.
 *
 * Inspirado en el componente x-input de gallery-lib-v2, reescrito desde cero
 * sin ngx-formly ni PrimeNG: solo Angular, HTML y CSS.
 */
@Component({
  selector: 'app-text-input',
  templateUrl: './text-input.html',
  styleUrl: './text-input.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TextInput),
      multi: true,
    },
  ],
})
export class TextInput implements ControlValueAccessor {
  /** Etiqueta mostrada encima del campo. */
  label = input<string>();

  /** Tipo de campo: determina el `type` nativo aplicado y validaciones asociadas. */
  type = input<TipoTextInput>('text');

  /** Texto de ejemplo mostrado cuando el campo está vacío. */
  placeholder = input('');

  /** Marca el campo como obligatorio (solo visual: agrega el asterisco al label). */
  required = input(false);

  /** Longitud máxima permitida; si se define, se muestra un contador de caracteres. */
  maxLength = input<number | null>(null);

  /** Ícono/emoji opcional mostrado a la izquierda del campo. */
  iconLeft = input<string>();

  /** Texto de ayuda mostrado debajo del campo cuando no hay error. */
  helpText = input<string>();

  /** Mensaje de error a mostrar; su sola presencia pinta el campo en estado inválido. */
  errorMessage = input<string>();

  /** Se emite en cada cambio de valor, además de la notificación al formulario vía CVA. */
  valorCambio = output<string>();

  /** Valor actual del campo (estado interno controlado por el propio componente). */
  protected valor = signal('');

  /** true mientras el usuario esté mostrando el password en texto plano. */
  protected mostrarPassword = signal(false);

  /** Deshabilitado a nivel de formulario, seteado por Angular Forms vía setDisabledState. */
  protected deshabilitadoPorFormulario = signal(false);

  /** Tipo real aplicado al <input> nativo: si es password y el usuario pidió verlo, se vuelve 'text'. */
  protected tipoNativo = computed(() =>
    this.type() === 'password' && this.mostrarPassword() ? 'text' : this.type()
  );

  /** Caracteres restantes antes de alcanzar `maxLength`, o null si no aplica límite. */
  protected caracteresRestantes = computed(() => {
    const limite = this.maxLength();
    return limite != null ? limite - this.valor().length : null;
  });

  /** Callback registrado por Angular Forms para notificar cambios de valor. */
  private onChange: (valor: string) => void = () => {};

  /** Callback registrado por Angular Forms para notificar que el control fue "tocado". */
  protected onTouched: () => void = () => {};

  /**
   * Maneja el evento `input` nativo del campo: actualiza el estado interno y
   * notifica tanto al formulario asociado (onChange) como a quien esté
   * escuchando el output `valorCambio`.
   */
  protected onInput(valorCrudo: string): void {
    this.valor.set(valorCrudo);
    this.onChange(valorCrudo);
    this.valorCambio.emit(valorCrudo);
  }

  /** Alterna entre mostrar el password en texto plano u oculto. */
  protected alternarVisibilidadPassword(): void {
    this.mostrarPassword.update((actual) => !actual);
  }

  /** ControlValueAccessor: Angular llama a este método para escribir un valor externo en el componente. */
  writeValue(valor: string | null): void {
    this.valor.set(valor ?? '');
  }

  /** ControlValueAccessor: registra la función a invocar cuando cambia el valor. */
  registerOnChange(fn: (valor: string) => void): void {
    this.onChange = fn;
  }

  /** ControlValueAccessor: registra la función a invocar cuando el control pierde el foco. */
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  /** ControlValueAccessor: habilita/deshabilita el campo cuando el FormControl asociado cambia de estado. */
  setDisabledState(deshabilitado: boolean): void {
    this.deshabilitadoPorFormulario.set(deshabilitado);
  }
}
