<div align="center">
    <img src="https://github.com/15Galan/42_project-readmes/blob/master/banners/cursus/projects/ft_printf-light.png#gh-light-mode-only" alt="Banner claro" />
    <img src="https://github.com/15Galan/42_project-readmes/blob/master/banners/cursus/projects/ft_printf-dark.png#gh-dark-mode-only" alt="Banner oscuro" />
    <br><br>
    <a href='https://profile.intra.42.fr/users/aarcos' target="_blank">
        <img alt='42 Madrid' src='https://img.shields.io/badge/42-Madrid-black?style=for-the-badge&logo=42&logoColor=white'/>
    </a>
    <img src="https://img.shields.io/badge/C-00599C?style=for-the-badge&logo=c&logoColor=white" />
    <img src="https://img.shields.io/badge/make-GNU-A42E2B?style=for-the-badge&logo=gnu&logoColor=white" />
</div>

---

# ft_printf

> Reimplementación de la función `printf` de C, uno de los proyectos del *common core* de la 42 School. El reto es
> escribir desde cero una función variádica que imprima texto con formato usando solo `write`.

---

## 🖨️ Míralo funcionando

Descarga [`docs/index.html`](docs/index.html) y ábrelo en el navegador. Escribe un nombre y un número, y `ft_printf`
rellena los huecos de un cartel en 3D. Se ve cómo saca las cifras una a una, al revés, y cómo les da la vuelta.

La página ejecuta el `printf/ft_printf.c` de este repositorio, sin cambios, compilado a WebAssembly. Ahí `long` tiene 32
bits, así que el número más bajo que admite es −2147483647. Esta versión visual está hecha con ayuda de IA para enseñar
el proyecto: **no es la entregada en 42 Madrid**.

```bash
python3 showcase/build.py   # necesita clang y wasm-ld
```

Si cambias la escena (`showcase/world.js`), hay que volver a empaquetarla antes (three.js 0.188.0, licencia MIT):

```bash
npm install --no-save three@0.188.0 esbuild && npx esbuild showcase/world.js --bundle --minify --format=iife --global-name=Cartel --outfile=showcase/world.bundle.js
```

---

## 📦 Descripción

`ft_printf` recorre la cadena de formato, detecta los especificadores (`%...`) y resuelve cada argumento con
`va_list` / `va_arg`. Todo se imprime carácter a carácter con `write(1, ...)` y la función devuelve el número
total de caracteres escritos, igual que la `printf` estándar.

## ⚙️ Objetivo del subject

- Implementar una función con el prototipo `int ft_printf(const char *format, ...)`.
- Manejar argumentos variables sin recurrir a la `printf` original.
- Replicar el comportamiento de los especificadores básicos y el valor de retorno.

## 🧩 Especificadores soportados

| Formato | Descripción                 |
|---------|-----------------------------|
| `%c`    | Carácter                    |
| `%s`    | Cadena (imprime `(null)` si el puntero es `NULL`) |
| `%d`    | Entero decimal con signo    |
| `%i`    | Entero decimal con signo    |
| `%u`    | Entero decimal sin signo    |
| `%x`    | Hexadecimal en minúsculas   |
| `%X`    | Hexadecimal en mayúsculas   |
| `%p`    | Puntero (prefijo `0x`)      |
| `%%`    | Carácter `%`                |

> El manejo de `%d`/`%i` usa un `long` interno para cubrir `INT_MIN` sin desbordamiento.

## 📁 Estructura del proyecto

```
printf/
├── printf/
│   ├── ft_printf.c         # Lógica principal: parsing y especificadores
│   ├── ft_printf.h         # Prototipos y cabeceras
│   ├── ft_printf_utils.c   # Auxiliares (ft_bzero, ft_calloc, ...)
│   ├── ft_puthex.c         # Impresión recursiva en base 16
│   ├── main.c              # Ejemplo mínimo de uso
│   ├── tester.c            # Batería de pruebas comparando con printf
│   └── Makefile
└── README.md
```

## 🔧 Compilación y uso

Los fuentes están dentro de la carpeta `printf/`:

```bash
cd printf
# Compilar el ejemplo de uso (main.c)
cc -Wall -Wextra -Werror ft_printf.c ft_printf_utils.c main.c -o ft_printf
./ft_printf
```

Ejemplo de llamada:

```c
#include "ft_printf.h"

int main(void)
{
    ft_printf("Hola %s! Tu nota es %d/100.\n", "Ariel", 100);
    return (0);
}
```

Salida:

```
Hola Ariel! Tu nota es 100/100.
```

## ✅ Pruebas

El repositorio incluye `tester.c`, que ejecuta muchos casos (enteros, límites como `INT_MIN`/`INT_MAX`,
punteros, hexadecimales, `(null)`, etc.) comparando la salida y el retorno de `ft_printf` con los de la `printf`
del sistema:

```bash
cd printf
cc ft_printf.c ft_printf_utils.c tester.c -o tester
./tester
```

## 🧑‍💻 Autor

Ariel Arcos — [@0xARCOS](https://github.com/0xARCOS) · Campus 42 Madrid

---

## 📜 Licencia

Proyecto del cursus de 42. Puedes clonarlo y estudiarlo con fines académicos o personales.
