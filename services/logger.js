const log = (level, message, meta = {}) => {
    const timestamp = new Date().toISOString();

    console.log(
        JSON.stringify({
            timestamp,
            level,
            message,
            ...meta,
        })
    );
};

module.exports = {
    debug(message, meta) {
        log('DEBUG', message, meta);
    },
    request(meta) {
        log('REQUEST', 'HTTP Request', meta);
    },
    error(message, meta) {
        log('ERROR', message, meta);
    },
    info(message, meta) {
        log('INFO', message, meta);
    }
}