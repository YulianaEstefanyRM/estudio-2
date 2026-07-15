# Funciones útiles de JavaScript / TypeScript

Documentación de referencia rápida con las funciones más usadas para **Arrays**, **Objetos**, **Strings** y **Números**, con un ejemplo de uso para cada una.

> ✅ **Imports:** todas las funciones de este documento son **nativas del lenguaje** (JavaScript/TypeScript). No requieren `import` ni declararse en el arreglo `imports: []` de ningún componente de Angular; están disponibles en cualquier archivo `.ts` sin configuración adicional.

---

## 📦 Arrays

### `push()`
Agrega uno o más elementos al final del array. Modifica el array original.
```js
const frutas = ['manzana', 'pera'];
frutas.push('uva');
console.log(frutas); // ['manzana', 'pera', 'uva']
```

### `pop()`
Elimina y devuelve el último elemento del array.
```js
const frutas = ['manzana', 'pera', 'uva'];
const ultima = frutas.pop();
console.log(ultima, frutas); // 'uva', ['manzana', 'pera']
```

### `shift()`
Elimina y devuelve el primer elemento del array.
```js
const frutas = ['manzana', 'pera'];
const primera = frutas.shift();
console.log(primera, frutas); // 'manzana', ['pera']
```

### `unshift()`
Agrega uno o más elementos al inicio del array.
```js
const frutas = ['pera'];
frutas.unshift('manzana');
console.log(frutas); // ['manzana', 'pera']
```

### `slice(inicio, fin)`
Devuelve una copia parcial del array sin modificar el original.
```js
const numeros = [1, 2, 3, 4, 5];
console.log(numeros.slice(1, 3)); // [2, 3]
```

### `splice(inicio, cantidad, ...items)`
Agrega, elimina o reemplaza elementos, modificando el array original.
```js
const numeros = [1, 2, 3, 4];
numeros.splice(1, 2, 'a', 'b');
console.log(numeros); // [1, 'a', 'b', 4]
```

### `map()`
Crea un nuevo array aplicando una función a cada elemento.
```js
const numeros = [1, 2, 3];
const dobles = numeros.map(n => n * 2);
console.log(dobles); // [2, 4, 6]
```

### `filter()`
Crea un nuevo array con los elementos que cumplen una condición.
```js
const numeros = [1, 2, 3, 4, 5];
const pares = numeros.filter(n => n % 2 === 0);
console.log(pares); // [2, 4]
```

### `reduce()`
Reduce el array a un único valor aplicando una función acumuladora.
```js
const numeros = [1, 2, 3, 4];
const suma = numeros.reduce((acc, n) => acc + n, 0);
console.log(suma); // 10
```

### `forEach()`
Ejecuta una función por cada elemento del array (no retorna nada).
```js
const numeros = [1, 2, 3];
numeros.forEach(n => console.log(n * 2)); // 2, 4, 6
```

### `find()`
Devuelve el primer elemento que cumple una condición.
```js
const numeros = [5, 12, 8, 130];
console.log(numeros.find(n => n > 10)); // 12
```

### `findIndex()`
Devuelve el índice del primer elemento que cumple una condición.
```js
const numeros = [5, 12, 8, 130];
console.log(numeros.findIndex(n => n > 10)); // 1
```

### `includes()`
Verifica si un array contiene un valor determinado.
```js
const numeros = [1, 2, 3];
console.log(numeros.includes(2)); // true
```

### `some()`
Verifica si al menos un elemento cumple una condición.
```js
const numeros = [1, 2, 3];
console.log(numeros.some(n => n > 2)); // true
```

### `every()`
Verifica si todos los elementos cumplen una condición.
```js
const numeros = [1, 2, 3];
console.log(numeros.every(n => n > 0)); // true
```

### `sort()`
Ordena los elementos del array (modifica el original).
```js
const numeros = [3, 1, 4, 1, 5];
numeros.sort((a, b) => a - b);
console.log(numeros); // [1, 1, 3, 4, 5]
```

### `join()`
Une todos los elementos del array en un string.
```js
const palabras = ['Hola', 'Mundo'];
console.log(palabras.join(' ')); // 'Hola Mundo'
```

### `concat()`
Combina dos o más arrays en uno nuevo.
```js
const a = [1, 2];
const b = [3, 4];
console.log(a.concat(b)); // [1, 2, 3, 4]
```

### `flat()`
Aplana arrays anidados en un solo nivel.
```js
const anidado = [1, [2, 3], [4, [5]]];
console.log(anidado.flat(2)); // [1, 2, 3, 4, 5]
```

### `Array.isArray()`
Verifica si un valor es un array.
```js
console.log(Array.isArray([1, 2, 3])); // true
```

---

## 🧩 Objetos

### `Object.keys()`
Devuelve un array con las claves (propiedades) de un objeto.
```js
const persona = { nombre: 'Ana', edad: 25 };
console.log(Object.keys(persona)); // ['nombre', 'edad']
```

### `Object.values()`
Devuelve un array con los valores de un objeto.
```js
const persona = { nombre: 'Ana', edad: 25 };
console.log(Object.values(persona)); // ['Ana', 25]
```

### `Object.entries()`
Devuelve un array de pares `[clave, valor]`.
```js
const persona = { nombre: 'Ana', edad: 25 };
console.log(Object.entries(persona)); // [['nombre', 'Ana'], ['edad', 25]]
```

### `Object.assign()`
Copia propiedades de uno o más objetos a un objeto destino.
```js
const base = { a: 1 };
const extra = { b: 2 };
const resultado = Object.assign({}, base, extra);
console.log(resultado); // { a: 1, b: 2 }
```

### `Object.freeze()`
Congela un objeto, impidiendo que se modifiquen sus propiedades.
```js
const config = Object.freeze({ debug: true });
config.debug = false; // no tiene efecto
console.log(config.debug); // true
```

### Spread operator `{ ...obj }`
Copia o combina propiedades de objetos de forma inmutable.
```js
const persona = { nombre: 'Ana' };
const conEdad = { ...persona, edad: 25 };
console.log(conEdad); // { nombre: 'Ana', edad: 25 }
```

### `hasOwnProperty()`
Verifica si el objeto tiene una propiedad propia (no heredada).
```js
const persona = { nombre: 'Ana' };
console.log(persona.hasOwnProperty('nombre')); // true
```

### Destructuring
Extrae propiedades de un objeto en variables individuales.
```js
const persona = { nombre: 'Ana', edad: 25 };
const { nombre, edad } = persona;
console.log(nombre, edad); // 'Ana', 25
```

### `Object.fromEntries()`
Convierte un array de pares `[clave, valor]` en un objeto.
```js
const entradas = [['a', 1], ['b', 2]];
console.log(Object.fromEntries(entradas)); // { a: 1, b: 2 }
```

---

## 🔤 Strings

### `length`
Propiedad que devuelve la cantidad de caracteres.
```js
console.log('Hola'.length); // 4
```

### `toUpperCase()` / `toLowerCase()`
Convierte el texto a mayúsculas o minúsculas.
```js
console.log('Hola'.toUpperCase()); // 'HOLA'
console.log('Hola'.toLowerCase()); // 'hola'
```

### `trim()`
Elimina espacios en blanco al inicio y al final.
```js
console.log('  Hola  '.trim()); // 'Hola'
```

### `slice()` / `substring()`
Extrae una parte del string.
```js
console.log('JavaScript'.slice(0, 4)); // 'Java'
```

### `split()`
Divide un string en un array según un separador.
```js
console.log('a,b,c'.split(',')); // ['a', 'b', 'c']
```

### `replace()` / `replaceAll()`
Reemplaza una parte del string por otra.
```js
console.log('Hola Mundo'.replace('Mundo', 'JS')); // 'Hola JS'
console.log('a-a-a'.replaceAll('a', 'b')); // 'b-b-b'
```

### `includes()`
Verifica si el string contiene una subcadena.
```js
console.log('Hola Mundo'.includes('Mundo')); // true
```

### `indexOf()`
Devuelve la posición de la primera aparición de un texto.
```js
console.log('Hola Mundo'.indexOf('Mundo')); // 5
```

### `startsWith()` / `endsWith()`
Verifica si el string empieza o termina con un texto dado.
```js
console.log('Hola Mundo'.startsWith('Hola')); // true
console.log('Hola Mundo'.endsWith('Mundo')); // true
```

### `concat()`
Une dos o más strings.
```js
console.log('Hola'.concat(' ', 'Mundo')); // 'Hola Mundo'
```

### `repeat()`
Repite el string las veces indicadas.
```js
console.log('ab'.repeat(3)); // 'ababab'
```

### `padStart()` / `padEnd()`
Rellena el string hasta una longitud determinada.
```js
console.log('5'.padStart(3, '0')); // '005'
console.log('5'.padEnd(3, '0')); // '500'
```

### Template literals
Permiten interpolar variables dentro de un string.
```js
const nombre = 'Ana';
console.log(`Hola, ${nombre}!`); // 'Hola, Ana!'
```

### `charAt()`
Devuelve el carácter en una posición específica.
```js
console.log('Hola'.charAt(1)); // 'o'
```

---

## 🔢 Números

### `parseInt()` / `parseFloat()`
Convierte un string en un número entero o decimal.
```js
console.log(parseInt('42px')); // 42
console.log(parseFloat('3.14m')); // 3.14
```

### `Number()`
Convierte un valor a número.
```js
console.log(Number('123')); // 123
```

### `toFixed()`
Redondea un número a una cantidad fija de decimales (devuelve string).
```js
console.log((3.14159).toFixed(2)); // '3.14'
```

### `Math.round()`
Redondea un número al entero más cercano.
```js
console.log(Math.round(4.6)); // 5
```

### `Math.floor()` / `Math.ceil()`
Redondea hacia abajo o hacia arriba.
```js
console.log(Math.floor(4.7)); // 4
console.log(Math.ceil(4.1)); // 5
```

### `Math.max()` / `Math.min()`
Devuelve el mayor o menor de una lista de números.
```js
console.log(Math.max(1, 5, 3)); // 5
console.log(Math.min(1, 5, 3)); // 1
```

### `Math.random()`
Genera un número aleatorio entre 0 (incluido) y 1 (excluido).
```js
const aleatorio = Math.floor(Math.random() * 10); // entero entre 0 y 9
console.log(aleatorio);
```

### `Math.pow()` / `**`
Eleva un número a una potencia.
```js
console.log(Math.pow(2, 3)); // 8
console.log(2 ** 3); // 8
```

### `Math.sqrt()`
Calcula la raíz cuadrada.
```js
console.log(Math.sqrt(16)); // 4
```

### `Number.isInteger()`
Verifica si un valor es un número entero.
```js
console.log(Number.isInteger(5)); // true
console.log(Number.isInteger(5.5)); // false
```

### `isNaN()`
Verifica si un valor no es un número válido.
```js
console.log(isNaN('texto')); // true
```

### `toString()`
Convierte un número a string, opcionalmente en otra base.
```js
console.log((255).toString(16)); // 'ff'
```
