import express from "express";
import axios from "axios";

const router = express.Router();

router.get("/", async (req, res) => {

    try {

        const response = await axios.get("http://localhost:5001/api/users");

        res.json(response.data);

    } catch (error) {

        res.status(500).json({
            message: "Failed to fetch users"
        });

    }

});

export default router;
