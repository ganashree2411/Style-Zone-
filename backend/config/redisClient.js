const { createClient } = require("redis");

const redisClient = createClient({
    url: "redis://localhost:6379"
});

redisClient.on("error", (err) => {
    console.error("Redis Error:", err);
});

async function connectRedis() {
    try {
        if (!redisClient.isOpen) {
            await redisClient.connect();
        }

        console.log("Redis connected");
    } catch (error) {
        console.error("Redis connection failed:", error);
        throw error;
    }
}

module.exports = {
    redisClient,
    connectRedis
};