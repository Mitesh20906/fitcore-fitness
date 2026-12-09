const { AppError, formatZodIssues } = require("../utils/errors");

function validate(schema, source, targetKey) {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      return next(
        new AppError(
          400,
          "VALIDATION_ERROR",
          "Please check the highlighted fields.",
          formatZodIssues(result.error)
        )
      );
    }
    req[targetKey] = result.data;
    return next();
  };
}

module.exports = {
  validateQuery: (schema) => validate(schema, "query", "validatedQuery"),
  validateBody: (schema) => validate(schema, "body", "validatedBody"),
  validateParams: (schema) => validate(schema, "params", "validatedParams"),
};
