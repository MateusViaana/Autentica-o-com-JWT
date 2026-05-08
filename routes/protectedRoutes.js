const express = require('express');

const authenticateToken = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/usuarios', authenticateToken, (req, res) => {

    res.json({
        message: 'Acesso autorizado',
        usuario: req.user
    });
});

router.post('/dados', authenticateToken, (req, res) => {

    res.json({
        message: 'Dados protegidos enviados',
        perfil: req.user.role
    });
});

module.exports = router;