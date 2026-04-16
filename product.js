const express = require('express');
const router = express.Router();


router.get('/', (req, res) => {
    products = [
        { id: 1, name: 'Mouse', price: 10 },
        { id: 2, name: 'Laptop', price: 20 },
        { id: 3, name: 'Monitor', price: 30 }
    ];
     
    res.json(products);
});

router.get('/special', (req, res) => {
    products = [
        { id: 1, name: 'Better Job', price: 10 },
        { id: 2, name: 'Better Salary', price: 20 },
        { id: 3, name: 'Better Life', price: 30 }
    ];
     
    res.json(products);
});

router.get('/:id', (req, res) => {
    const id = parseInt(req.params.id);

    products = [
        { id: 1, name: 'Mouse', price: 10 },
        { id: 2, name: 'Laptop', price: 20 },
        { id: 3, name: 'Monitor', price: 30 }
    ];
     
    const requestedProduct = products.find(p => p.id === id);

    res.json(requestedProduct);
});

module.exports = router;