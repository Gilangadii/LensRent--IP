const router = require('express').Router();
const EquipmentController = require('../controllers/equipmentController');
const authorization = require('../middlewares/authorization');

router.post('/ai/recommend', EquipmentController.recommend);
router.post('/:id/midtrans-token', EquipmentController.createMidtransToken);
router.patch('/:id/rent', EquipmentController.rent);
router.patch('/:id/return', EquipmentController.returnEquipment);
router.get('/', EquipmentController.getAll);
router.get('/:id', EquipmentController.getOne);
router.post('/', authorization, EquipmentController.create);
router.put('/:id', authorization, EquipmentController.update);
router.delete('/:id', authorization, EquipmentController.delete);

module.exports = router;
