
import express from "express";
import { mkdir, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import multer from "multer";
import Food from "../models/Food.js";
import adminAuth from "../middleware/adminAuth.js";

const router = express.Router();
const FOOD_IMAGE_DIRECTORY = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../../frontend/src/assets"
);
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_IMAGE_SIZE, files: 1 },
    fileFilter: (req, file, callback) => {
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
            return callback(new Error("Only JPEG, PNG, and WebP images are supported."));
        }
        return callback(null, true);
    },
});

function getImageExtension(file) {
    const { buffer, mimetype } = file;
    if (
        mimetype === "image/jpeg" &&
        buffer.length >= 3 &&
        buffer[0] === 0xff &&
        buffer[1] === 0xd8 &&
        buffer[2] === 0xff
    ) {
        return "jpg";
    }
    if (
        mimetype === "image/png" &&
        buffer.length >= 8 &&
        buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
    ) {
        return "png";
    }
    if (
        mimetype === "image/webp" &&
        buffer.length >= 12 &&
        buffer.toString("ascii", 0, 4) === "RIFF" &&
        buffer.toString("ascii", 8, 12) === "WEBP"
    ) {
        return "webp";
    }
    return "";
}

// GET all foods
router.get("/", async (req, res) => {
    try {
        const foods = await Food.find().sort({ createdAt: -1 });

        res.status(200).json({ foods });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET one food for the admin edit form
router.get("/:id", async (req, res) => {
    try {
        const food = await Food.findById(req.params.id);

        if (!food) {
            return res.status(404).json({ message: "Food not found" });
        }

        res.status(200).json({ food });
    } catch (error) {
        const status = error.name === "CastError" ? 400 : 500;
        res.status(status).json({ message: error.message });
    }
});

// GET uploaded food image
router.get("/images/:filename", (req, res, next) => {
    if (!/^food-[0-9a-f-]{36}\.(jpg|png|webp)$/i.test(req.params.filename)) {
        return res.status(404).json({ message: "Image not found." });
    }

    return res.sendFile(req.params.filename, { root: FOOD_IMAGE_DIRECTORY }, (error) => {
        if (!error || res.headersSent) return;
        if (error.statusCode === 404) {
            return res.status(404).json({ message: "Image not found." });
        }
        return next(error);
    });
});

// POST - Upload food image
router.post("/upload-image", adminAuth, (req, res, next) => {
    upload.single("image")(req, res, async (error) => {
        if (error) {
            const status = error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
            return res.status(status).json({ message: error.message });
        }
        if (!req.file) {
            return res.status(400).json({ message: "Choose an image to upload." });
        }

        const extension = getImageExtension(req.file);
        if (!extension) {
            return res.status(400).json({ message: "The uploaded file is not a valid JPEG, PNG, or WebP image." });
        }

        const filename = `food-${randomUUID()}.${extension}`;
        try {
            await mkdir(FOOD_IMAGE_DIRECTORY, { recursive: true });
            await writeFile(path.join(FOOD_IMAGE_DIRECTORY, filename), req.file.buffer, { flag: "wx" });
            return res.status(201).json({ imagePath: `/images/${filename}` });
        } catch (writeError) {
            return next(writeError);
        }
    });
});

// POST - Add new food
router.post("/", adminAuth, async (req, res) => {
    try {
        const {
            name,
            category,
            price,
            time,
            description,
            image,
            badge,
        } = req.body;

        if (
            typeof name !== "string" ||
            !name.trim() ||
            typeof category !== "string" ||
            !category.trim() ||
            price === undefined ||
            price === null ||
            price === "" ||
            typeof time !== "string" ||
            !time.trim() ||
            typeof description !== "string" ||
            !description.trim() ||
            typeof image !== "string" ||
            !image.trim()
        ) {
            return res.status(400).json({
                message: "Name, category, price, preparation time, description, and image are required.",
            });
        }

        const food = await Food.create({
            name,
            category,
            price,
            time,
            description,
            image,
            badge,
        });

        res.status(201).json({
            message: "Food added successfully",
            food,
        });
    } catch (error) {
        const status = error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
        res.status(status).json({ message: error.message });
    }
});

// PUT - Update food
router.put("/:id", adminAuth, async (req, res) => {
    try {
        const { name, category, price, time, description, image, badge, available } = req.body;
        const foodData = { name, category, price, time, description, image, badge, available };
        Object.keys(foodData).forEach((key) => {
            if (foodData[key] === undefined) delete foodData[key];
        });

        const food = await Food.findByIdAndUpdate(
            req.params.id,
            foodData,
            {
                new: true,
                runValidators: true,
            }
        );

        if (!food) {
            return res.status(404).json({
                message: "Food not found",
            });
        }

        res.status(200).json({
            message: "Food updated successfully",
            food,
        });
    } catch (error) {
        const status = error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
        res.status(status).json({ message: error.message });
    }
});

// DELETE - Delete food
router.delete("/:id", adminAuth, async (req, res) => {
    try {
        const food = await Food.findByIdAndDelete(req.params.id);

        if (!food) {
            return res.status(404).json({
                message: "Food not found",
            });
        }

        res.status(200).json({
            message: "Food deleted successfully",
        });
    } catch (error) {
        const status = error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
        res.status(status).json({ message: error.message });
    }
});

export default router;
