const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { list, create, getOne, update, remove } = require('../controllers/task.controller');

const router = express.Router();

router.use(requireAuth);
router.get('/', list);
router.post('/', create);
router.get('/:id', getOne);
router.patch('/:id', update);
router.delete('/:id', remove);

module.exports = router;
