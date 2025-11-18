const { createRating } = require("../services/rating.service");
const { ratingCreateSchema } = require("../validations/rating.validation");

async function createRatingController(req, res) {
  try {
    const userId = req.user.id;

    const ratingCheck = ratingCreateSchema.safeParse(req.body);

    if (!ratingCheck.success)
      return res.status(400).json({
        message: "Ratings are incorrect",
      });

    const { storeId, rating } = ratingCheck.data;

    const newRating = await createRating(userId, storeId, rating);

    return res.status(201).json({
      message: "Rating done",
      newRating,
    });
  } catch (err) {
    res.status(401).json({
      message: err.message,
    });
  }
}

module.exports = {
  createRatingController,
};
