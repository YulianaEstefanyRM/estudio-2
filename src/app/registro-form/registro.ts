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
