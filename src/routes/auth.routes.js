const router = require('express').Router();
const AuthController = require('../controllers/AuthController');
const auth = require('../middlewares/auth');

router.post('/login', AuthController.login);
router.get('/perfil', auth, AuthController.perfil);
router.put('/password', auth, AuthController.cambiarPassword);
router.delete('/logout', auth, AuthController.logout);

module.exports = router;
