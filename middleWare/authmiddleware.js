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
    res.redirect('/'); 
}

//ensure user is a sales Rep
exports.ensureSalesRep = (req,res,next)=> {
    if(req.session.user && req.session.user.role === 'salesrep'){
        return next();
    }
    res.redirect('/'); 
}

//ensure user is farmer
exports.ensureFarmer = (req,res,next)=> {
    if(req.session.user && req.session.user.role === 'farmer'){
        return next();
    }
    res.redirect('/'); 
}
