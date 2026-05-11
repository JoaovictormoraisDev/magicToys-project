const express = require("express");
const carrinhoController = require("../controllers/carrinhoController");

const router = express.Router();

router.get("/carrinho", carrinhoController.getItens);
router.post("/carrinho", carrinhoController.addItem);
router.put("/carrinho/:produtoId", carrinhoController.updateQuantidade);
router.delete("/carrinho", carrinhoController.clear);
router.delete("/carrinho/:produtoId", carrinhoController.removeItem);

module.exports = router;
