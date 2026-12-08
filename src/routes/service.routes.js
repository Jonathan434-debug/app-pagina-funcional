const router = require('express').Router();
const ServiceController = require('../controllers/ServiceController');
const auth = require('../middlewares/auth');

router.use(auth);
router.post('/', ServiceController.crear);
router.get('/', ServiceController.listar);
router.get('/:id', ServiceController.obtener);
router.put('/:id', ServiceController.actualizar);
router.delete('/:id', ServiceController.eliminar);

module.exports = router;
