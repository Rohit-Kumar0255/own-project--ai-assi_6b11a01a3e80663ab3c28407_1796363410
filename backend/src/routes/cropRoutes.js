const express = require('express');
const router = express.Router();
const {
  createCrop,
  getMyCrops,
  getCropById,
  updateCrop,
  deleteCrop
} = require('../controllers/cropController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.post('/', createCrop);
router.get('/', getMyCrops);
router.get('/:id', getCropById);
router.put('/:id', updateCrop);
router.delete('/:id', deleteCrop);

module.exports = router;
