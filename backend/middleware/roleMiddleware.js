/**
 * authorize(...roles)
 * Usage: authorize('admin', 'receptionist')
 * Must be placed AFTER protect middleware
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied – role '${req.user.role}' is not permitted to perform this action`,
      });
    }
    next();
  };
};

module.exports = { authorize };
