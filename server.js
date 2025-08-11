// 1. Dependencies
const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const passport = require('passport');
const moment = require('moment');
const flash = require('connect-flash');
require('dotenv').config();

// Use Imported Models
const Notification = require('./models/notification');
const User = require('./models/User');

// Use Imported Routes
const indexRoutes = require('./routes/indexRoutes');
const farmerRoutes = require('./routes/farmerRoutes');
const authRoutes = require('./routes/authRoutes');
const managerRoutes = require('./routes/managerRoutes');
const requestRoutes = require('./routes/requestRoutes');
const salesrepRoutes = require('./routes/salesrepRoutes');
const notificationsRoute = require('./routes/notifRoutes');


// 2. Instantiations
const app = express();
const port = 3000;

// 3. Configurations
app.locals.moment = moment;

mongoose.connect(process.env.DATABASE);
mongoose.connection
  .once('open', () => {
    console.log('Mongoose connection open');
  })
  .on('error', (error) => {
    console.error(`Connection error: ${error.message}`);
  });

app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

// 4. Middleware
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

// Persistent session storage
app.use(
  session({
    secret: 'prayer',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.DATABASE,
      ttl: 60 * 60 * 24, // 1 day
    }),
    cookie: {
      maxAge: 1000 * 60 * 60 * 24, // 1 day in ms
    },
  })
);

// Passport
app.use(passport.initialize());
app.use(passport.session());
passport.use(User.createStrategy());
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// Flash messages
app.use(flash());

// Set currentUser globally
app.use((req, res, next) => {
  res.locals.currentUser = req.user;
  next();
});

// Set flash messages globally
app.use((req, res, next) => {
  res.locals.messages = {
    success: req.flash('success'),
    error: req.flash('error'),
  };
  next();
});

// Notification unread count middleware
app.use(async (req, res, next) => {
  if (req.isAuthenticated()) {
    try {
      let filter = {};
      if (req.user.role === 'manager') {
        filter = { forRole: 'manager', isRead: false };
      } else if (req.user.role === 'farmer') {
        filter = { forRole: 'farmer', user: req.user._id, isRead: false };
      } else if (req.user.role === 'salesrep') {
        filter = { forRole: 'salesrep', user: req.user._id, isRead: false };
      }
      const unreadCount = await Notification.countDocuments(filter);
      res.locals.unreadCount = unreadCount;
    } catch (err) {
      console.error('Unread notification count error:', err);
      res.locals.unreadCount = 0;
    }
  } else {
    res.locals.unreadCount = 0;
  }
  next();
});

// 5. Routes
app.use('/', indexRoutes);
app.use('/', farmerRoutes);
app.use('/', authRoutes);
app.use('/', managerRoutes);
app.use('/', salesrepRoutes);
app.use('/', requestRoutes);
app.use('/', notificationsRoute);



// 404 handler
app.use((req, res) => {
  res.status(404).render('404');
});

// 6. Bootstrapping Server
app.listen(port, () => console.log(`Listening on port ${port}`));