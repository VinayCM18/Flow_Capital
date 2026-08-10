import express from 'express';
import { bootstrapAdmin } from './src/utils/bootstrap';
const app = express();
app.get('/', (req, res) => res.send('ok'));
bootstrapAdmin().then(() => {
  app.listen(5000, () => console.log('Server is running on port 5000'));
});
