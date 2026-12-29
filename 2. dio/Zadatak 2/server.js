const { createPool } = require('./db');
const { createApp } = require('./app');

const pool = createPool();
const app = createApp(pool);
const PORT = Number(process.env.PORT || 3002);

app.listen(PORT, () => {
  console.log(`Zadatak 2 server pokrenut na http://localhost:${PORT}`);
});
