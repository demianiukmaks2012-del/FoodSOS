'use strict';
const port = Number(process.env.PORT || 4173);
require('node:http').createServer(require('./lib/site.js'))
  .listen(port, '127.0.0.1', () => console.log('FoodSOS http://127.0.0.1:' + port));
