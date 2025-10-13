// routes/accountRoute.js
const express = require("express")
const router = new express.Router()
const utilities = require("../utilities")
const accountController = require("../controllers/accountController")
const regValidate = require('../utilities/account-validation')

// Default account management view
router.get("/",  utilities.checkLogin, utilities.handleErrors(accountController.buildAccountManagement))

// Route to build login view
router.get("/login", utilities.handleErrors(accountController.buildLogin))

// Route to build registration view
router.get("/register", utilities.handleErrors(accountController.buildRegister))

// Route to process the registration data
router.post(
  "/register",
  regValidate.registationRules(),
  regValidate.checkRegData,
  utilities.handleErrors(accountController.registerAccount)
)

// Process the login request
router.post(
  "/login",
  regValidate.loginRules(),
  regValidate.checkLoginData,
  utilities.handleErrors(accountController.accountLogin)
)

// Deliver the update form
router.get("/update/:accountId", utilities.checkJWTToken, utilities.handleErrors(accountController.buildUpdateAccount));

// Process account info update
router.post(
  "/update/:accountId",
  regValidate.updateRules(),   
  regValidate.checkUpdateData,
  utilities.handleErrors(accountController.updateAccount)
);

// Process password change
router.post(
  "/update-password",
  regValidate.passwordRules(),    
  regValidate.checkPasswordData, 
  utilities.handleErrors(accountController.updatePassword)
);

// Route to log out
router.get("/logout", (req, res) => {
  res.clearCookie("jwt"); 
  req.flash("message", "You have been logged out.");
  res.redirect("/"); 
});

module.exports = router
