import express from "express";
import 'dotenv/config';
const port = process.env.PORT || 3000;

export default class Server {
  constructor() {
    this.app = express();
  }

  start() {
    this.app.get('/', (req, res) => {
      res.send('Hello World')
    });

    this.app.listen(port, () => {
      console.log('Server is running on http://localhost:' + port)
    });
  }
}

