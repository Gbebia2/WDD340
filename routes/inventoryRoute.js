// Needed Resources 
const express = require("express")
const router = new express.Router()
const invController = require("../controllers/invController")
const utilities = require("../utilities")
const invValidation = require("../utilities/inventory-validation")

// Public routes
router.get("/type/:classificationId", utilities.handleErrors(invController.buildByClassificationId));
router.get('/detail/:invId', utilities.handleErrors(invController.buildDetailView))
router.get("/trigger-error", utilities.handleErrors(invController.triggerError))
router.get('/search', utilities.handleErrors(invController.searchInventory));


// Management view (admin/employee only)
router.get("/", utilities.checkEmployee, utilities.handleErrors(invController.showManagement));

// Add-classification routes (admin/employee only)
router.get('/classification/add', utilities.checkEmployee, utilities.handleErrors(invController.buildAddClassification));
router.post(
  '/classification/add',
  utilities.checkEmployee,
  invValidation.classificationRules(),
  invValidation.checkClassificationData,
  utilities.handleErrors(invController.addClassification)
)

// Add-inventory routes (admin/employee only)
router.get("/inventory/add", utilities.checkEmployee, utilities.handleErrors(invController.buildAddInventory))
router.post(
  "/inventory/add",
  utilities.checkEmployee,
  invValidation.inventoryRules(),
  invValidation.checkInventoryData,
  utilities.handleErrors(invController.addInventory)
)

module.exports = router;
