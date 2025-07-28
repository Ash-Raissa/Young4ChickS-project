//1. Dependencies
const express = require('express');
const path = require('path');
const mongoose = require('mongoose');

const expressSession = require('express-session')({
  secret: 'prayer',
  resave: false,
  saveUninitialized: false
});
const passport = require('passport');

const flash = require('connect-flash');  //new

require('dotenv').config();

//Import User Model
const User = require('./models/User');



// Import Routes
const indexRoutes = require('./routes/indexRoutes');
const chickRoutes = require('./routes/chickRoutes');
const farmerRoutes = require('./routes/farmerRoutes');
const authRoutes = require('./routes/authRoutes');
const managerRoutes = require('./routes/managerRoutes');



//2. Instatiations
const app = express();
const port = 3000;








//3. Configurations
mongoose.connect(process.env.DATABASE);
mongoose.connection
    .once('open', () => {
        console.log('Mongoose connection open')
    })
    .on('error', (error) => {
        console.error(`Connection error: ${error.message}`)
    })
app.set('view engine', 'pug')
app.set('views', path.join(__dirname, 'views'));





//4. Middleware
// app.use((res, req, next) => {
//     console.log('A new request received at' + Date.now());
//     next();
// });

app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(expressSession);
app.use(passport.initialize());
app.use(passport.session());

app.use((req, res, next) => {         //neww
  res.locals.currentPath = req.path;
  next();
});
app.use(flash()); //new

app.use((req, res, next) => {
  res.locals.currentUser = req.user; // neww
  res.locals.success_msg = req.flash('success');
  res.locals.error_msg = req.flash('error');
  next();
});

//Passport Configurations
passport.use(User.createStrategy());
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());





//5. Routes
// Using Imported Routes
app.use('/', indexRoutes);
app.use('/', chickRoutes);
app.use('/', farmerRoutes);
app.use('/', authRoutes);
app.use('/', managerRoutes);

















//For non-existing routes
app.use((req, res) => {
    res.status(404).render('404');
});

// 6.Bootstrapping Server

app.listen(port, () => console.log(`listening on port ${port}`));