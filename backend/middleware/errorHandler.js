function errorHandler(err, req, res, next) {
  console.error(err);
  if (res.headersSent) {
    return next(err);
  }
  const statusCode = err.status || 500;
  if (statusCode === 500) {
    return res.status(500).json({ message: "Internal server error." });
  }
  res.status(statusCode).json({ message: err.message || "Something went wrong." });
}

module.exports = errorHandler;
