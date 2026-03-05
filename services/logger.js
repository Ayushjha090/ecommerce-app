const COLORS = {
  reset: "\x1b[0m",
  // text colors
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  magenta: "\x1b[35m",
  cyan: "\x1b[36m",
  white: "\x1b[37m",
  // background colors
  bgRed: "\x1b[41m",
  bgYellow: "\x1b[43m",
  bgBlue: "\x1b[44m",
  // styles
  bold: "\x1b[1m",
  dim: "\x1b[2m",
};

const LEVEL_STYLES = {
  DEBUG: { color: COLORS.cyan, icon: "🔍" },
  REQUEST: { color: COLORS.green, icon: "🌐" },
  INFO: { color: COLORS.blue, icon: "ℹ️" },
  WARN: { color: COLORS.yellow, icon: "⚠️" },
  ERROR: { color: `${COLORS.bold}${COLORS.red}`, icon: "❌" },
};

const isDevelopment = process.env.NODE_ENV === "development";

const formatMeta = (meta) => {
  if (!meta || Object.keys(meta).length === 0) return "";
  return "\n" + JSON.stringify(meta, null, 2); // pretty print meta in dev
};

const log = (level, message, meta = {}) => {
  const timestamp = new Date().toISOString();
  const style = LEVEL_STYLES[level];

  if (isDevelopment) {
    // colorized, human-readable format for development
    const coloredLevel = `${style.color}${COLORS.bold}[${level}]${COLORS.reset}`;
    const coloredTime = `${COLORS.dim}${timestamp}${COLORS.reset}`;
    const coloredMsg = `${style.color}${message}${COLORS.reset}`;
    const metaStr = formatMeta(meta);

    console.log(
      `${style.icon}  ${coloredTime} ${coloredLevel} ${coloredMsg}${metaStr}`,
    );
  } else {
    // plain JSON for production (easy to parse by log aggregators)
    console.log(JSON.stringify({ timestamp, level, message, ...meta }));
  }
};

module.exports = {
  debug(message, meta) {
    log("DEBUG", message, meta);
  },
  request(meta) {
    log("REQUEST", "HTTP Request", meta);
  },
  error(message, meta) {
    log("ERROR", message, meta);
  },
  info(message, meta) {
    log("INFO", message, meta);
  },
  warn(message, meta) {
    log("WARN", message, meta);
  },
};
