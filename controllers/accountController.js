const utilities = require("../utilities")
const accountModel = require("../models/account-model")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
require("dotenv").config()

/* ****************************************
*  Deliver login view
* *************************************** */
async function buildLogin(req, res, next) {
  let nav = await utilities.getNav()
  res.render("account/login", {
    title: "Login",
    nav,
  })
}


/* ****************************************
*  Deliver registration view
* *************************************** */
async function buildRegister(req, res, next) {
  let nav = await utilities.getNav()
  res.render("account/register", {
    title: "Register",
    nav,
    errors: null
  })
}

/* ****************************************
*  Process Registration
* *************************************** */
async function registerAccount(req, res) {
  let nav = await utilities.getNav()
  const { account_firstname, account_lastname, account_email, account_password } = req.body

   const hashedPassword = await bcrypt.hash(account_password, 10)

  const regResult = await accountModel.registerAccount(
    account_firstname,
    account_lastname,
    account_email,
    hashedPassword
  )

  if (regResult) {
    req.flash(
      "notice",
      `Congratulations, you\'re registered ${account_firstname}. Please log in.`
    )
    res.status(201).render("account/login", {
      title: "Login",
      nav,
    })
  } else {
    req.flash("notice", "Sorry, the registration failed.")
    res.status(501).render("account/register", {
      title: "Registration",
      nav,
    })
  }
}

/* ****************************************
 *  Process login request
 * ************************************ */
async function accountLogin(req, res) {
  let nav = await utilities.getNav()
  const account_email = req.body.account_email.toLowerCase()
  const { account_password } = req.body
  const accountData = await accountModel.getAccountByEmail(account_email)
  if (!accountData) {
    req.flash("notice", "Please check your credentials and try again.")
    res.status(400).render("account/login", {
      title: "Login",
      nav,
      errors: null,
      account_email,
    })
    return
  }
  try {
    if (await bcrypt.compare(account_password, accountData.account_password)) {
      delete accountData.account_password
      const accessToken = jwt.sign(accountData, process.env.ACCESS_TOKEN_SECRET, { expiresIn: 3600 * 1000 })
      if (process.env.NODE_ENV === 'development') {
        res.cookie("jwt", accessToken, { httpOnly: true, maxAge: 3600 * 1000 })
      } else {
        res.cookie("jwt", accessToken, { httpOnly: true, secure: true, maxAge: 3600 * 1000 })
      }
      return res.redirect("/account/")
    }
    else {
      req.flash("notice", "Please check your credentials and try again.")
      res.status(400).render("account/login", {
        title: "Login",
        nav,
        errors: null,
        account_email,
      })
    }
  } catch (error) {
    throw new Error('Access Forbidden')
  }
}

/* ***************************
 *  Build account management view
 * ************************** */
async function buildAccountManagement (req, res, next) {
  const nav = await utilities.getNav()
  const account = res.locals.accountData;
  
  res.render("account/management", {
    title: "Account Management",
    nav,
    message: req.flash("message"),
    errors: [],
    account,
  })
}

async function buildUpdateAccount(req, res, next) {
  const nav = await utilities.getNav();
  const accountId = req.params.accountId;
  const account = await accountModel.getAccountById(accountId);

  if (!account) {
    req.flash("message", "Account not found");
    return res.redirect("/account/");
  }

  res.render("account/update", {
    title: "Update Account",
    nav,
    errors: [],
    account,
  });
}

async function updateAccount(req, res) {
  const nav = await utilities.getNav();
  const { account_id, account_firstname, account_lastname, account_email } = req.body;

  const result = await accountModel.updateAccountInfo(account_id, account_firstname, account_lastname, account_email);

  if (!result) {
    req.flash("message", "Update failed. Try again.");
    return res.redirect(`/account/update/${account_id}`);
  }

  req.flash("message", "Account info updated successfully.");
  res.redirect("/account/");
}

async function updatePassword(req, res) {
  const nav = await utilities.getNav();
  const { account_id, account_password } = req.body;

  const hashedPassword = await bcrypt.hash(account_password, 10);
  const result = await accountModel.updateAccountPassword(account_id, hashedPassword);

  if (!result) {
    req.flash("message", "Password update failed. Try again.");
    return res.redirect(`/account/update/${account_id}`);
  }

  req.flash("message", "Password updated successfully.");
  res.redirect("/account/");
}


module.exports = { 
  buildLogin, 
  buildRegister, 
  registerAccount, 
  accountLogin, 
  buildAccountManagement, 
  buildUpdateAccount, 
  updateAccount, 
  updatePassword 
}