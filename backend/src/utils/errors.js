class AppError extends Error {
  constructor(statusCode, code, message, details = undefined) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

function formatZodIssues(zodError) {
  return zodError.issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.join(".") : "request",
    message: issue.message,
  }));
}

function maskEmail(email) {
  const [local, domain] = String(email).split("@");
  if (!domain) return "***";
  const visible = local.length > 1 ? local[0] : "*";
  return `${visible}***@${domain}`;
}

module.exports = {
  AppError,
  formatZodIssues,
  maskEmail,
};
