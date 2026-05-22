const express = require('express');
const cors = require('cors');

const productRoutes = require('./product');

const app = express();
const port = 3000;

app.use(cors({
    origin: ['http://localhost:5500','http://127.0.0.1:5500']
}));

app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
});

app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url} ${res.statusCode} - ${duration}ms`);
  });
  next();
});


app.use(express.json());
app.use('/products', productRoutes);


app.get('/', (req, res) => {
    res.send('Hello, From Express ! 😎');
});

app.get('/about', (req, res) => {
    res.send('This is about page ! 😍');
});

app.get('/contact', (req, res) => {
    res.send('This is contact page ! 😆');
});


app.get('/message', (req, res) => {
    res.json({ message: 'Hello from your express backend 😀' });
});


app.post('/contact', (req, res) => {
    const {name, message} = req.body
    console.log('Received name:', name);
    console.log('Received message:', message);
    res.json({ message: `Thank you, ${name}! Your message has been received successfully!` });
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});
