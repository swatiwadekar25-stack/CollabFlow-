
const notFound = (req, res, next) => {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

const errorHandler = (err, req, res, next) => {
  if (err.code === "CORS_ORIGIN_DENIED") {
    return res.status(403).json({
      message: "Origin is not allowed by CORS.",
    });
  }

  console.error(err);

  if (res.headersSent) {
    return next(err);
  }

  const statusCode = res.statusCode >= 400 ? res.statusCode : 500;

  res.status(statusCode).json({
    message:
      statusCode === 500
        ? "Internal server error"
        : err.message || "Request failed",
  });
};

export { notFound, errorHandler };
