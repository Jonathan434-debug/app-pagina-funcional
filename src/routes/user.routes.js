const router = require('express').Router();
const UserController = require('../controllers/UserController');
const auth = require('../middlewares/auth');

router.post('/', UserController.crear); // registro público
router.get('/', auth, UserController.listar);
router.get('/:id', auth, UserController.obtener);
router.put('/:id', auth, UserController.actualizar);
router.delete('/:id', auth, UserController.eliminar);

module.exports = router;
