const express = require("express");
const router = express.Router();
const produtoController = require("../controllers/produtoController");

router.get("/produtos", produtoController.getAll);
router.get("/produtos/:id", produtoController.getById);
router.post("/produtos", produtoController.create);
router.put("/produtos/:id", produtoController.update);
router.delete("/produtos/:id", produtoController.delete);

module.exports = router;