const { successResponse, errorResponse } = require("./apiResponse");

const OK = (res, data, message = "Success") => {
    return successResponse(res, data, message, 200);
};

const CREATED = (res, data, message = "Created successfully") => {
    return successResponse(res, data, message, 201);
};

const UPDATED = (res, data, message = "Updated successfully") => {
    return successResponse(res, data, message, 200);
};

const DELETED = (res, message = "Deleted successfully") => {
    return successResponse(res, null, message, 200);
};

const BAD_REQUEST = (res, message = "Bad Request", error = null) => {
    return errorResponse(res, message, 400, error);
};

const UNAUTHORIZED = (res, message = "Unauthorized") => {
    return errorResponse(res, message, 401);
};

const FORBIDDEN = (res, message = "Forbidden") => {
    return errorResponse(res, message, 403);
};

const NOT_FOUND = (res, message = "Resource not found") => {
    return errorResponse(res, message, 404);
};

const CONFLICT = (res, message = "Conflict") => {
    return errorResponse(res, message, 409);
};

const VALIDATION_ERROR = (res, message = "Validation Error", error = null) => {
    return errorResponse(res, message, 422, error);
};

const SERVER_ERROR = (res, error = null) => {
    return errorResponse(res, "Internal Server Error", 500, error);
};

module.exports = {
    OK,
    CREATED,
    UPDATED,
    DELETED,
    BAD_REQUEST,
    UNAUTHORIZED,
    FORBIDDEN,
    NOT_FOUND,
    CONFLICT,
    VALIDATION_ERROR,
    SERVER_ERROR
};