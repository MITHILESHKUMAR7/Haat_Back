const successResponse = (res, data, message = "Success", statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    statusCode,
    message,
    data
  });
};

const errorResponse = (
  res,
  message = "Internal Server Error",
  statusCode = 500,
  error = null
) => {
  return res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    error
  });
};

module.exports = {
  successResponse,
  errorResponse
};