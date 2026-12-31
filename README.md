# Baloto Analytics 2.0

Aplicación estática PWA. Sin servidor ni API. El ZIP contiene los archivos de publicación en su raíz.

## Actualizar GitHub Pages
1. Exportar un respaldo JSON desde el dispositivo con el histórico más actualizado.
2. Descomprimir el ZIP. En https://github.com/amavilad/baloto-analytics entrar a Add file > Upload files; seleccionar todos los archivos extraídos (no el ZIP ni la carpeta exterior). Confirmar Commit changes en la rama de publicación habitual.
3. Abrir https://amavilad.github.io/baloto-analytics/index.html y recargar. En PC, Ctrl+F5. En móvil cerrar y volver a abrir la aplicación; el nuevo service worker invalida la caché anterior. No borrar datos del sitio.
4. Confirmar que el encabezado dice Baloto Analytics 2.0 y que el histórico coincide. Si no coincide, importar el JSON guardado. La importación reemplaza, no fusiona.

## Funciones
- Se conserva la clave de almacenamiento `baloto-v6` con `rows` y `used`. Los parámetros se guardan aparte. No se incluye el respaldo personal en los archivos públicos; importar el propio si es necesario.
- Generador: 962.598 combinaciones de cinco números, mismas exclusiones y prioridad de niveles originales. Se ordena el mejor nivel por el mismo puntaje que utiliza el evaluador; se elige del decil superior. La SB respeta la ventana original y el corte del puntaje.
- Evaluador: permite editar los cinco números y SB, ver exclusiones, grado de flexibilización, componentes y diferencia con el original. La combinación original no se penaliza por estar recién registrada en `used`.
- Ponderación global inicial: 65% reglas / 35% histórico. Ajustable. Reglas: 100 menos 7 por nivel, 18 por exclusión y 15 por SB fuera de ventana, con piso 0. No modifica las exclusiones obligatorias ni el orden de niveles del generador.
- Histórico: modalidad seleccionada, frecuencia 20%, reciente 15%, retraso 10%, patrones 30%, asociaciones 15%, SB 10%. Patrones se recalculan con los datos disponibles; distribuciones, franjas ajustadas por tamaño, parejas y tríos con frecuencia esperada, comparación entre mitades temporales. Las reglas originales usan ambas modalidades.
- Backtest: 30 fechas, 1.800 candidatos aleatorios por fecha; usa solo fechas anteriores. Compara aciertos con una selección uniforme reproducible. Es una aproximación muestreada, no una réplica exhaustiva del generador ni prueba de poder predictivo.

## Limitaciones
Puntajes descriptivos, no probabilidades. Las asociaciones son exploratorias y no se corrigen por comparaciones múltiples. Un sorteo justo e independiente no se vuelve predecible por frecuencias o retrasos. Se conserva el almacenamiento local, sin sincronización automática. Probado motor en Node con respaldo real de 588 resultados; la navegación local de Chromium está bloqueada en el entorno de pruebas, por lo que el despliegue PWA y la interfaz en dispositivos reales requieren comprobación después de publicar.
