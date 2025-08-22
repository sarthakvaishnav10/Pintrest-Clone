var express = require('express');
var router = express.Router();
const userModel = require("./users");
const postModel = require("./post");  
const passport = require('passport');
const localStrategy = require('passport-local');
passport.use(new localStrategy(userModel.authenticate()));
const upload = require('./multer');



/* GET home page. */
router.get('/', function(req, res, next) {
  res.render('index', { title: 'Express' });
});

function IsLoggedin(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect('/login');
}

router.post('/register', function(req, res,) {
  let { username,fullName, email } = req.body
  let userdata = new userModel({
    username,
    fullName,
    email
  });

  userModel.register(userdata, req.body.password).then(function(registereduser) {
    passport.authenticate('local')(req, res, function() {
      res.redirect('/profile');
    });
  });
});

router.get('/feed', IsLoggedin, function(req, res) {
  res.render('/feed',);
});

router.post('/login', passport.authenticate('local', {
  successRedirect: '/profile',
  failureRedirect: '/login',
  failureFlash: true
}));
router.get('/profile', IsLoggedin,async function(req, res) {
  const user = await userModel.findOne({ 
    username: req.session.passport.user
  })
  .populate('posts')
  res.render('profile', { user });
});

router.get("/login", function (req, res) {
  res.render("login", { error: req.flash("error") });
});

router.post("/upload", IsLoggedin, upload.single("file"), async function(req, res) {
  if (!req.file) {
    return res.status(400).send("No file uploaded.");
  }
  const user = await userModel.findOne({ username: req.session.passport.user });
  const post = await postModel({
    postText: req.body.caption,
    image: req.file.path,
    user: user._id
  });
  user.posts.push(post._id);
  await user.save(); 
  res.send('File Uploaded Successfully');
});

router.get('/logout', function(req, res) {
  req.logout(function(err) {
    if (err) { return next(err); }
    res.redirect('/login');
  });
});

module.exports = router;
