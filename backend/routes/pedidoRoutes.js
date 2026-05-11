const express = require("express");
const pedidoController = require("../controllers/pedidoController");

const router = express.Router();

router.get("/pedidos", pedidoController.getMeusPedidos);
router.post("/pedidos", pedidoController.create);

module.exports = router;
