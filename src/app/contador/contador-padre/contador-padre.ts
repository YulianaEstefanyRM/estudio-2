import { Component } from '@angular/core';
import { ContadorHijo } from '../contador-hijo/contador-hijo';

@Component({
  selector: 'app-contador-padre',
  imports: [ContadorHijo],
  templateUrl: './contador-padre.html',
  styleUrl: './contador-padre.css',
})
export class ContadorPadre {
  // Estado que vive únicamente en el padre.
  contador = 0;

  // Se ejecuta cuando el hijo emite el evento "incrementar".
  incrementarContador(): void {
    this.contador++;
  }

  // Se ejecuta cuando el hijo emite el evento "decrementar".
  decrementarContador(): void {
    this.contador--;
  }
}
