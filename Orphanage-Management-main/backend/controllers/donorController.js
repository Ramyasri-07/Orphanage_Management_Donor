const Donor = require("../models/Donor");
const DonationDetail = require("../models/DonationDetail");

// =======================================
// GET DONOR PROFILE
// =======================================
const getDonorProfile = async (req, res) => {

    try {

        const { login } = req.params;

        const donor = await Donor.findOne({

            $or: [

                { email: login },

                { phone: login }

            ]

        });

        if (!donor) {

            return res.status(404).json({

                success: false,

                message: "Donor not found"

            });

        }

        const history = await DonationDetail.find({

            donorLogin: login

        }).sort({

            createdAt: -1

        });

        let totalAmount = 0;

        history.forEach((item) => {

            totalAmount += item.amount;

        });

        res.json({

            success: true,

            donor,

            totalAmount,

            totalDonations: history.length,

            history

        });

    }

    catch (error) {

        console.log(error);

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};

module.exports = {

    getDonorProfile

};