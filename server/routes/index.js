const router = require('express').Router();
const authentication = require('../middlewares/authentication');
const errorHandler = require('../middlewares/error-handler');

router.use('/', require('./auth'));
router.use(authentication);
router.use('/equipments', require('./equipment'));
router.use(errorHandler);

module.exports = router;
