const router = require('express').Router();
const ProductController = require('../controllers/ProductController');
const auth = require('../middlewares/auth');

router.use(auth);
router.post('/', ProductController.crear);
router.get('/', ProductController.listar);
router.get('/:id', ProductController.obtener);
router.put('/:id', ProductController.actualizar);
router.delete('/:id', ProductController.eliminar);

module.exports = router;
