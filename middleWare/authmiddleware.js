//Ensure user is authenticated

exports.ensureAuthenticated = (req,res,next)=> {
  if (req.isAuthenticated && req.isAuthenticated()) {
    return next();
  }
  res.redirect('/login');
}

//Ensure user is a manager

exports.ensureManager = (req,res,next)=> {
    if(req.session.user && req.session.user.role === 'manager'){
        return next();
    }
    res.redirect('/'); //unauthenticated managers are sent back to login page
}

//ensure user is a sales Rep
exports.ensureSaleRep = (req,res,next)=> {
    if(req.session.user && req.session.user.role === 'sales_rep'){
        return next();
    }
    res.redirect('/'); //unauthenticated sales reps are sent back to login page
}

//ensure user is farmer
exports.ensureFarmer = (req,res,next)=> {
    if(req.session.user && req.session.user.role === 'farmer'){
        return next();
    }
    res.redirect('/'); //unauthenticated farmers are sent back to login page
}
