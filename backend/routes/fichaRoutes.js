const express = require('express');
const router = express.Router();
const fichaController = require('../controllers/fichaController');

// Rutas para Fichas
router.post('/', fichaController.crearFicha);
router.get('/buscar', fichaController.buscarFichas);
router.get('/:id', fichaController.getFichaById);
router.put('/:id', fichaController.actualizarFicha);
router.delete('/:id', fichaController.eliminarFicha);

module.exports = router;
