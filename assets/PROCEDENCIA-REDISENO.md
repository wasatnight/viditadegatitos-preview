# Procedencia de recursos del rediseño

- `gatitas/*.webp`: derivados WebP optimizados de los JPG y PNG de igual nombre proporcionados para este proyecto. Se conserva el contenido y la proporción de cada original. Redimensionados a un máximo de 1200 px con Pillow, calidad WebP 85. Los JPG/PNG originales y `gatitas/PROCEDENCIA.md` permanecen en la copia.
- `game-preview.webp`: captura local real del canvas de `escondite.html`, realizada durante la revisión del 30 de noviembre de 2026. Derivada de captura del navegador y codificada WebP calidad 90. No es una ilustración generada.
- `portada-prismatica.webp`, `favicon.svg` y otros recursos anteriores: reutilizados del proyecto existente sin regenerarlos.
- `fredoka-medium.ttf`: archivo original del proyecto. Licencia conservada en `Fredoka-LICENSE.txt`.
- Nunito y Gloock: obtenidas de Google Fonts con el comando font-fetch de Impeccable. Licencias OFL en `fonts/`.
- GSAP 3.15.1, ScrollTrigger y Flip: copias locales de la instalación existente del entorno. Información de distribución en `vendor/GSAP-README.md`.
- Iconos vectoriales de la interfaz: geometría SVG creada para este rediseño, con un solo grosor de trazo. No se han incorporado recursos de stock nuevos.
