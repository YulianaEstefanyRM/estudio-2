import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-contador-hijo',
  imports: [],
  templateUrl: './contador-hijo.html',
  styleUrl: './contador-hijo.css',
})
export class ContadorHijo {
  // Padre -> Hijo: el padre pasa el valor actual mediante un @Input.
  @Input() valor = 0;

  // Hijo -> Padre: el hijo avisa al padre que se pulsó un botón,
  // pero es el padre quien decide cómo actualizar el estado.
  @Output() incrementar = new EventEmitter<void>();
  @Output() decrementar = new EventEmitter<void>();

  onIncrementar(): void {
    this.incrementar.emit();
  }

  onDecrementar(): void {
    this.decrementar.emit();
  }
}
