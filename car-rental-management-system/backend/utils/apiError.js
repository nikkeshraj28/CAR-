const DATABASE_UNAVAILABLE_CODES = new Set([
    'ECONNREFUSED',
    'ECONNRESET',
    'ETIMEDOUT',
    'ENOTFOUND',
    'PROTOCOL_CONNECTION_LOST',
    'PROTOCOL_ENQUEUE_AFTER_FATAL_ERROR',
    'ER_ACCESS_DENIED_ERROR',
    'ER_BAD_DB_ERROR',
    'ER_NO_SUCH_TABLE',
    'ER_BAD_FIELD_ERROR',
]);

function sendDatabaseError(res, error, action = 'complete the request') {
    const code = error?.code || 'UNKNOWN_DATABASE_ERROR';
    console.error(`Database operation failed: ${code}`);

    if (DATABASE_UNAVAILABLE_CODES.has(code)) {
        return res.status(503).json({
            error: 'Database unavailable or not initialized. Start MySQL in XAMPP, verify the local .env settings, and run the database setup scripts.',
        });
    }

    return res.status(500).json({ error: `Unable to ${action}.` });
}

module.exports = { sendDatabaseError };