const fs = require("fs");
const path = require("path");

const cacheDirectory = path.resolve(__dirname, "..", "node_modules", ".cache");

try {
    fs.rmSync(cacheDirectory, { recursive: true, force: true });
    console.log("Frontend build cache cleared.");
} catch (error) {
    console.error(`Unable to clear the frontend cache: ${error.message}`);
    process.exitCode = 1;
}
