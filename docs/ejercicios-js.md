# Ejercicios de Programación (Nivel Medio)

Ejercicios prácticos para reforzar el uso de funciones de **Arrays**, **Objetos**, **Strings** y **Números** (ver [funciones-js.md](./funciones-js.md)). Cada ejercicio incluye el enunciado, el resultado esperado y una posible solución.

> ✅ **Imports:** ninguna solución de este documento requiere `import` de Angular ni de terceros; son funciones nativas de JavaScript/TypeScript.

---

## 📦 Arrays

### 1. Filtrar y transformar precios
Dado un array de productos, obtén los nombres (en mayúsculas) de los productos cuyo precio sea mayor a 100.
```js
const productos = [
  { nombre: 'mouse', precio: 50 },
  { nombre: 'monitor', precio: 250 },
  { nombre: 'teclado', precio: 120 },
  { nombre: 'cable', precio: 15 },
];

// Resultado esperado: ['MONITOR', 'TECLADO']

function nombresCaros(productos) {
  return productos
    .filter(p => p.precio > 100)
    .map(p => p.nombre.toUpperCase());
}

console.log(nombresCaros(productos));
```

### 2. Agrupar por categoría con `reduce`
Agrupa una lista de tareas según su estado (`pendiente`, `en progreso`, `completada`).
```js
const tareas = [
  { titulo: 'Diseño', estado: 'completada' },
  { titulo: 'Backend', estado: 'en progreso' },
  { titulo: 'Frontend', estado: 'en progreso' },
  { titulo: 'Testing', estado: 'pendiente' },
];

// Resultado esperado:
// {
//   completada: ['Diseño'],
//   'en progreso': ['Backend', 'Frontend'],
//   pendiente: ['Testing']
// }

function agruparPorEstado(tareas) {
  return tareas.reduce((acc, tarea) => {
    if (!acc[tarea.estado]) acc[tarea.estado] = [];
    acc[tarea.estado].push(tarea.titulo);
    return acc;
  }, {});
}

console.log(agruparPorEstado(tareas));
```

### 3. Eliminar duplicados manteniendo el orden
Dado un array de números con valores repetidos, devuelve uno sin duplicados.
```js
const numeros = [1, 2, 2, 3, 4, 4, 4, 5];

// Resultado esperado: [1, 2, 3, 4, 5]

function sinDuplicados(arr) {
  return arr.filter((valor, indice) => arr.indexOf(valor) === indice);
}

console.log(sinDuplicados(numeros));
```

### 4. Segundo valor máximo
Encuentra el segundo número más grande de un array sin ordenar todo el array.
```js
const numeros = [10, 5, 20, 8, 20, 15];

// Resultado esperado: 15

function segundoMaximo(arr) {
  const unicos = [...new Set(arr)].sort((a, b) => b - a);
  return unicos[1];
}

console.log(segundoMaximo(numeros));
```

---

## 🧩 Objetos

### 5. Combinar configuración por defecto
Crea una función que reciba una configuración parcial y la combine con valores por defecto, sin mutar ninguno de los objetos originales.
```js
const defaults = { tema: 'claro', idioma: 'es', notificaciones: true };
const configUsuario = { tema: 'oscuro' };

// Resultado esperado: { tema: 'oscuro', idioma: 'es', notificaciones: true }

function combinarConfig(defaults, configUsuario) {
  return { ...defaults, ...configUsuario };
}

console.log(combinarConfig(defaults, configUsuario));
```

### 6. Invertir claves y valores
Dado un objeto simple, invierte sus claves y valores.
```js
const codigos = { rojo: 'R', verde: 'G', azul: 'B' };

// Resultado esperado: { R: 'rojo', G: 'verde', B: 'azul' }

function invertirObjeto(obj) {
  return Object.fromEntries(
    Object.entries(obj).map(([clave, valor]) => [valor, clave])
  );
}

console.log(invertirObjeto(codigos));
```

### 7. Contar propiedades por tipo de dato
Dado un objeto con valores mixtos, cuenta cuántas propiedades hay de cada tipo (`string`, `number`, `boolean`, etc.).
```js
const persona = { nombre: 'Ana', edad: 25, activo: true, pais: 'Ecuador' };

// Resultado esperado: { string: 2, number: 1, boolean: 1 }

function contarPorTipo(obj) {
  return Object.values(obj).reduce((acc, valor) => {
    const tipo = typeof valor;
    acc[tipo] = (acc[tipo] || 0) + 1;
    return acc;
  }, {});
}

console.log(contarPorTipo(persona));
```

---

## 🔤 Strings

### 8. Verificar si es un palíndromo
Verifica si una frase es palíndroma, ignorando espacios, mayúsculas y tildes.
```js
// Resultado esperado: true
function esPalindromo(texto) {
  const limpio = texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]/g, '');
  return limpio === limpio.split('').reverse().join('');
}

console.log(esPalindromo('Anita lava la tina')); // true
console.log(esPalindromo('Hola Mundo')); // false
```

### 9. Contar ocurrencias de cada palabra
Dado un texto, cuenta cuántas veces aparece cada palabra (ignorando mayúsculas/minúsculas).
```js
const texto = 'el perro corre el gato duerme el perro ladra';

// Resultado esperado: { el: 3, perro: 2, corre: 1, gato: 1, duerme: 1, ladra: 1 }

function contarPalabras(texto) {
  return texto
    .toLowerCase()
    .split(' ')
    .reduce((acc, palabra) => {
      acc[palabra] = (acc[palabra] || 0) + 1;
      return acc;
    }, {});
}

console.log(contarPalabras(texto));
```

### 10. Convertir a "Title Case"
Convierte una frase para que cada palabra empiece con mayúscula.
```js
// Resultado esperado: 'Hola Mundo Desde Angular'
function tituloCase(texto) {
  return texto
    .split(' ')
    .map(palabra => palabra.charAt(0).toUpperCase() + palabra.slice(1).toLowerCase())
    .join(' ');
}

console.log(tituloCase('hola MUNDO desde angular'));
```

### 11. Generar un slug para URLs
Convierte un título en un slug válido para una URL (minúsculas, sin espacios, separado por guiones).
```js
// Resultado esperado: 'guia-de-angular-para-principiantes'
function generarSlug(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');
}

console.log(generarSlug('Guía de Angular para Principiantes'));
```

---

## 🔢 Números

### 12. Validar si un número es primo
Escribe una función que determine si un número es primo.
```js
// Resultado esperado: true (7), false (10)
function esPrimo(n) {
  if (n < 2) return false;
  for (let i = 2; i <= Math.sqrt(n); i++) {
    if (n % i === 0) return false;
  }
  return true;
}

console.log(esPrimo(7));  // true
console.log(esPrimo(10)); // false
```

### 13. Calcular estadísticas básicas
Dado un array de números, calcula el promedio, el máximo y el mínimo.
```js
const notas = [85, 92, 78, 90, 88];

// Resultado esperado: { promedio: 86.6, max: 92, min: 78 }

function estadisticas(numeros) {
  const suma = numeros.reduce((acc, n) => acc + n, 0);
  return {
    promedio: Number((suma / numeros.length).toFixed(1)),
    max: Math.max(...numeros),
    min: Math.min(...numeros),
  };
}

console.log(estadisticas(notas));
```

### 14. Formatear precio como moneda
Convierte un número a un string con formato de moneda (dos decimales y separador de miles).
```js
// Resultado esperado: '$1,234.50'
function formatearMoneda(valor) {
  return '$' + valor.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

console.log(formatearMoneda(1234.5));
```

### 15. Generar un rango de números
Crea una función que genere un array de números entre un valor inicial y final (inclusive).
```js
// Resultado esperado: [5, 6, 7, 8, 9, 10]
function generarRango(inicio, fin) {
  return Array.from({ length: fin - inicio + 1 }, (_, i) => inicio + i);
}

console.log(generarRango(5, 10));
```

---

## 💡 Reto combinado

### 16. Reporte de ventas
Dado un array de ventas, genera un reporte con: total vendido, producto más vendido (por cantidad) y nombres de productos en mayúsculas ordenados alfabéticamente.
```js
const ventas = [
  { producto: 'laptop', cantidad: 3, precioUnitario: 800 },
  { producto: 'mouse', cantidad: 10, precioUnitario: 20 },
  { producto: 'teclado', cantidad: 5, precioUnitario: 45 },
];

// Resultado esperado:
// {
//   total: 2825,
//   masVendido: 'mouse',
//   productos: ['LAPTOP', 'MOUSE', 'TECLADO']
// }

function reporteVentas(ventas) {
  const total = ventas.reduce((acc, v) => acc + v.cantidad * v.precioUnitario, 0);

  const masVendido = ventas.reduce((prev, actual) =>
    actual.cantidad > prev.cantidad ? actual : prev
  ).producto;

  const productos = ventas
    .map(v => v.producto.toUpperCase())
    .sort();

  return { total, masVendido, productos };
}

console.log(reporteVentas(ventas));
```
