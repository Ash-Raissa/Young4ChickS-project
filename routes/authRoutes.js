const express = require('express');
const router = express.Router();
const passport = require('passport');

const User = require('../models/User');
const { ensureAuthenticated } = require('../middleWare/authmiddleware');

// SignUp route

router.get('/signup', (req, res) => {
    res.render('signUp')
})
router.post('/signup', async (req, res) => {
    try {
        const user = new User(req.body);
        let existingUser = await User.findOne({ email: req.body.email })
        if (existingUser) {
            return res.status(400).send('User already exists')
        } else {
            await User.register(user, req.body.password, (err) => {
                if (err) {
                    throw err;
                }
                res.redirect('/login')
            });
        }
    } catch (error) {
        res.status(400).send('Sorry,something went wrong')
    }

});


//Login Route
router.get('/login', (req, res) => {
    res.render('login');
});

router.post('/login', passport.authenticate('local', {
    failureRedirect: '/login',
    failureFlash: true // this is good for error messages
}), (req, res) => {
    req.session.user = req.user;

    req.flash('success', `Hello ${req.user.firstName} ${req.user.lastName}, welcome to your dashboard!`);

    if (req.user.role == 'farmer') {
        res.redirect('/farmer/dashboard');
    } else if (req.user.role == 'salesrep') {
        res.redirect('/salesrep/dashboard');
    } else if (req.user.role == 'manager') {
        res.redirect('/manager/dashboard');
    } else {
        res.send('You do not have a role in the system');
    }
});



//Logout Route

router.get('/logout', (req, res) => {
    if (req.session) {
        req.session.destroy((error) => {
            if (error) {
                return res.status(500).send('error loging out')
            }
            res.redirect('/')
        })
    }

})


module.exports = router;