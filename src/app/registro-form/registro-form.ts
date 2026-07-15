import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Subscription } from 'rxjs';
import { Registro, RegistroService } from './registro';

@Component({
  selector: 'app-registro-form',
  imports: [ReactiveFormsModule],
  templateUrl: './registro-form.html',
  styleUrl: './registro-form.css',
})
export class RegistroForm implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private registroService = inject(RegistroService);
  private registrosSub!: Subscription;

  registros: Registro[] = [];

  formulario: FormGroup = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    edad: [null, [Validators.required, Validators.min(0), Validators.max(120)]],
    pais: ['', Validators.required],
    aceptaTerminos: [false, Validators.requiredTrue],
    comentarios: [''],
  });

  get f() {
    return this.formulario.controls;
  }

  ngOnInit(): void {
    this.registrosSub = this.registroService.registros$.subscribe(
      (registros) => {
        this.registros = registros;
      }
    );
  }

  ngOnDestroy(): void {
    this.registrosSub.unsubscribe();
  }

  onSubmit(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.registroService.agregarRegistro(this.formulario.value as Registro);
    this.formulario.reset({ aceptaTerminos: false });
  }
}
