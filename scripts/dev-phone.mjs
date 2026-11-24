// Inicia Vite en HTTPS y accesible desde la red local (para probar en iPhone/Android por Wi-Fi).
import { createServer } from 'vite';
process.env.PHONE = '1';
const server = await createServer();
await server.listen();
server.printUrls();
