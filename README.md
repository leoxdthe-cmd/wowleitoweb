# Wow-Launcher · Web de descargas

La web que sirve `wowleito.fun` está en `dist/`. Es el proyecto Pages `wow-launcher`. Consulta el manifiesto público de Cloudflare R2 en `https://actualizaciones.wowleito.fun/version.json`. El portal de comunidad, la tienda, el ejecutable y sus actualizaciones internas se administran por separado.

## Enviar la web a GitHub

Crea un repositorio privado vacío en GitHub llamado `wow-launcher-web`. Desde la carpeta que contiene este README, configura el remoto y sube el commit local.

```powershell
git remote add origin https://github.com/TU-USUARIO/wow-launcher-web.git
git push -u origin main
```

Si GitHub devuelve un 403 de cuenta suspendida, revisa primero el acceso de la cuenta en [GitHub Support](https://support.github.com/).

## Publicar en Cloudflare Pages desde GitHub

1. En Workers & Pages verifica que `wow-launcher` es el proyecto que sirve `wowleito.fun` y que su rama de producción es `main`. Para el proyecto existente de Direct Upload, usa GitHub Actions con Wrangler. Si ya tiene integración nativa con GitHub, administra esa conexión desde Pages con rama `main`, preset None, comando de build vacío y salida `dist`, y usa un solo método de despliegue.
2. En Cloudflare crea un token con permiso de cuenta **Cloudflare Pages Edit**, limitado a la cuenta que contiene `wow-launcher`.
3. En GitHub, abre el repositorio y entra en **Settings → Secrets and variables → Actions**. En **Secrets**, crea `CLOUDFLARE_API_TOKEN`. En **Variables**, crea `CLOUDFLARE_ACCOUNT_ID` con el ID de la cuenta de Cloudflare.
4. En GitHub abre **Actions → Publicar web del launcher → Run workflow**, selecciona `main` y ejecuta el flujo cuando quieras publicar. Verifica el resultado y abre `wowleito.fun`.
5. Para desplegar en cada push a `main` que cambie la web, crea la variable `PAGES_AUTO_DEPLOY` con valor `true`.

El flujo publica únicamente `dist/`. No requiere permisos sobre DNS, R2, D1 ni la tienda. [Flujo de Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/).

## Publicar una versión del launcher en R2

1. En el bucket `wow-launcher`, sube los archivos definitivos bajo `releases/<versión>/`, donde `<versión>` usa tres números, como `1.0.5`. Incluye el código fuente correspondiente y los avisos aplicables al distribuir compilaciones derivadas.
2. Verifica que las URLs públicas de esos archivos correspondan al dominio de actualizaciones. En PowerShell, usa `Get-FileHash -Algorithm SHA256 -LiteralPath 'archivo.exe'` y `(Get-Item -LiteralPath 'archivo.exe').Length` para obtener el hash y el tamaño.
3. Prepara `version.json` con los valores reales. Este ejemplo muestra la estructura.

```json
{
  "version": "1.0.5",
  "notes": "Cambios de esta versión",
  "files": [
    {
      "type": "x64-setup",
      "url": "https://actualizaciones.wowleito.fun/releases/1.0.5/Wow-Launcher-x64.exe",
      "bytes": 123456,
      "sha256": "REEMPLAZAR_POR_EL_SHA256_REAL_DE_64_CARACTERES"
    }
  ]
}
```

Tipos admitidos: `x64-setup`, `x64-portable`, `x86-setup`, `x86-portable` y `source`.

4. Sube `version.json` al final, en la raíz de R2, con `Content-Type: application/json` y `Cache-Control: no-store`. Mantén ese objeto fuera de reglas de caché. La web mostrará la nueva versión al volver a cargar sin otro despliegue de Pages.
5. Comprueba las descargas, las notas y el SHA-256 desde `https://wowleito.fun`.

R2 ya permite el origen de producción `https://wowleito.fun`. Conserva los orígenes autorizados del bucket cuando edites CORS. Para consultar el manifiesto real desde localhost o un dominio de vista previa agrega ese origen exacto si corresponde. Si quieres ensayar con el manifiesto vacío, el archivo `version.json` del repo es solo una referencia y no se publica con la web.
