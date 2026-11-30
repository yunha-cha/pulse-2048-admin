import { app } from './app';

const port = Number(process.env.PORT ?? 3001);
const host = '127.0.0.1';
app.listen(port, host, () => {
  console.log(`PULSE:2048 admin listening on http://${host}:${port}`);
});
