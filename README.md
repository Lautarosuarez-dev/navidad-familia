# Cena de Navidad

Página para que cada persona elija lo que quiere comer, y el panel de quien organiza calcule la lista de compras exacta.

- **Familia:** `https://lautarosuarez-dev.github.io/navidad-familia/`
- **Panel:** el mismo link con `?admin` al final (pide PIN).

## Puesta en marcha (una sola vez)

1. Abrí la planilla **Cena de Navidad 2026 - elecciones** en Google Drive.
2. Andá a **Extensiones → Apps Script**. Borrá lo que haya, pegá todo `apps-script.gs` y cambiá `ELEGI_UN_PIN` por un PIN tuyo, por ejemplo `'4821'`. Guardá.
3. Tocá **Implementar → Nueva implementación → ⚙️ → Aplicación web**.
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier persona**
   - Tocá **Implementar** y autorizá con tu cuenta. Si aparece "Google no verificó esta app", tocá **Configuración avanzada → Ir a … (no seguro)**: es tu propio script.
4. Copiá la URL que termina en `/exec` y pasámela, así la pongo en `API_URL` dentro de `index.html`.

Si más adelante cambiás el script, usá **Implementar → Administrar implementaciones → ✏️ → Versión: Nueva**. Así la URL sigue siendo la misma.

## Cómo calcula

- **Entradas:** una porción por persona que la elige.
- **Carne:** 450 g crudos por adulto, repartidos entre los cortes que eligió. Las achuras y las alitas pesan menos en el reparto. Chorizo, morcilla, provoleta y verduras asadas van aparte, por persona.
- **Ensaladas:** 2 porciones de ~150 g por adulto, repartidas entre las que eligió.
- **Bebidas:** 1,5 L sin alcohol y 600 ml con alcohol por adulto.
- **Hambre:** "Poquito" es 70 % y "Mucha" es 130 %.
- **Chicos:** cada uno suma 40 % de un adulto promedio, sin alcohol.
- **Margen:** se agrega un 10 % extra y se redondea a lo que se puede comprar (¼ kg, botellas, etc.).

Todo se puede cambiar desde el panel, en las pestañas **Ajustes** y **Menú y precios**.
