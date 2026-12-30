# Yae-Baileys

Con un socket conectado puedes activar el indicador de escritura por mensaje de texto en chats individuales y grupos.

```js
await sock.sendMessage(jid, { text: 'Hola' }, { showTyping: true })
```

La opción está desactivada por defecto. Envía dos eventos adicionales por conversación activa sin esperar su confirmación. Si el envío termina enseguida, el indicador podría no verse. Para omitir la consulta de vista previa de un enlace, usa `{ text: url, linkPreview: false }` como contenido.

Con el paquete opcional ws se desactiva la compresión de tramas cifradas. Las consultas simultáneas de conexión multimedia comparten una petición y se puede reintentar tras un fallo. Las cachés externas sin mget deben admitir hasta ocho lecturas simultáneas. La caché integrada conserva mget.

## Pruebas locales

Con Node 24, ejecuta `npm install --no-save ws@8` y luego `node --experimental-test-module-mocks --test test/speed.test.js`. La prueba de caché simula 48 lecturas de 5 ms. No mide la entrega en WhatsApp.
