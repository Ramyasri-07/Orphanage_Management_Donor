const jwt = require("jsonwebtoken");

const adminAuth = (req, res, next) => {

    try {

        const token = req.headers.authorization;

        if (!token) {

            return res.status(401).json({

                success: false,
                message: "Access Denied"

            });

        }

        const actualToken = token.startsWith("Bearer ")
            ? token.split(" ")[1]
            : token;

        const decoded = jwt.verify(
            actualToken,
            process.env.JWT_SECRET
        );

        req.admin = decoded;

        next();

    }

    catch (error) {

        return res.status(401).json({

            success: false,
            message: "Invalid or Expired Token"

        });

    }

};

module.exports = adminAuth;