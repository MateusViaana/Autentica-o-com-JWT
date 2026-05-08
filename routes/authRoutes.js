const express = require('express');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

const refreshTokens = [];

// Usuário mockado
const user = {
    id: 1,
    nome: 'Mateus',
    username: 'admin',
    password: '123456',
    role: 'admin'
};

// LOGIN
router.post('/login', (req, res) => {

    const { username, password } = req.body;

    if (
        username !== user.username ||
        password !== user.password
    ) {
        return res.status(401).json({
            error: 'Credenciais inválidas'
        });
    }

    const accessToken = jwt.sign(
        {
            id: user.id,
            nome: user.nome,
            role: user.role
        },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: '15m' }
    );

    const refreshToken = jwt.sign(
        {
            id: user.id,
            tokenId: uuidv4()
        },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: '7d' }
    );

    refreshTokens.push(refreshToken);

    res.json({
        accessToken,
        refreshToken
    });
});

// REFRESH
router.post('/refresh', (req, res) => {

    const { refreshToken } = req.body;

    if (!refreshToken) {
        return res.status(401).json({
            error: 'Refresh token obrigatório'
        });
    }

    if (!refreshTokens.includes(refreshToken)) {
        return res.status(403).json({
            error: 'Refresh token inválido'
        });
    }

    jwt.verify(
        refreshToken,
        process.env.REFRESH_TOKEN_SECRET,
        (err, decoded) => {

            if (err) {
                return res.status(403).json({
                    error: 'Refresh token expirado'
                });
            }

            const newAccessToken = jwt.sign(
                {
                    id: decoded.id,
                    role: 'admin'
                },
                process.env.ACCESS_TOKEN_SECRET,
                { expiresIn: '15m' }
            );

            res.json({
                accessToken: newAccessToken
            });
        }
    );
});

// LOGOUT
router.post('/logout', (req, res) => {

    const { refreshToken } = req.body;

    const index = refreshTokens.indexOf(refreshToken);

    if (index > -1) {
        refreshTokens.splice(index, 1);
    }

    res.json({
        message: 'Logout realizado'
    });
});

module.exports = router;