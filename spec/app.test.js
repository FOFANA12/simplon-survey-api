const request = require('request');
const baseUrl = 'http://localhost:3000/';

describe('GET /', () => {
 it('responds with status 200 and message "Hello World!"', done => {
  request.get(baseUrl, (error, response, body) => {
   expect(response.statusCode).toBe(200);
   expect(body).toBe('Hello World!');
   done();
  });
 });
});
