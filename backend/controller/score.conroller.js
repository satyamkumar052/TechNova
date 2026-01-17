import Score from "../models/score.model.js";
import User from "../models/user.model.js";

export const addScore = async (req, res) => {
  try {
    const { token, subject, difficulty, scoreValue } = req.body;

    if (!token || !subject || !difficulty || scoreValue == null) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const user = await User.findOne({ token });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const existingScore = await Score.findOne({
      userId: user._id,
      subject,
      difficulty
    });

    // Case 1: no record → create
    if (!existingScore) {
      const newScore = await Score.create({
        userId: user._id,
        subject,
        difficulty,
        score: scoreValue
      });

      return res.status(201).json({
        message: "Score created",
        score: newScore
      });
    }

    // Case 2: new score is higher → update
    if (scoreValue > existingScore.score) {
      existingScore.score = scoreValue;
      await existingScore.save();

      return res.status(200).json({
        message: "Score updated",
        score: existingScore
      });
    }

    // Case 3: lower or equal score → ignore
    return res.status(200).json({
      message: "Score not updated (lower than existing)",
      score: existingScore
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};




export const getScores = async (req, res) => {
    try {
        const {token} = req.body;

        const user = await User.findOne({ token })
        .populate('userId', 'username email');
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        
        const scores = await Score.find({ userId: user._id });
        res.status(200).json({ scores });

    } catch (error) {
        res.status(500).json({ message: "Error fetching scores", error: error.message });
    }
};

export const getSubjectProgress = async (req, res) => {
  const { token } = req.query;

  const user = await User.findOne({ token });
  if (!user) return res.status(404).json({ message: "User not found" });

  const data = await Score.aggregate([
    { $match: { userId: user._id } },
    {
      $group: {
        _id: "$subject",
        totalScore: { $sum: "$score" }
      }
    }
  ]);

  res.json(data);
};



export const getLeaderboard = async (req, res) => {
  try {
    const { subject } = req.query;

    const leaderboard = await Score.aggregate([
      subject ? { $match: { subject } } : { $match: {} },

      {
        $group: {
          _id: "$userId",
          maxScore: { $max: "$score" }
        }
      },

      { $sort: { maxScore: -1 } },
      { $limit: 5 },

      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user"
        }
      },
      { $unwind: "$user" },

      {
        $project: {
          _id: 0,
          username: "$user.username",
          score: "$maxScore"
        }
      }
    ]);

    res.status(200).json({ leaderboard });
  } catch (err) {
    res.status(500).json({ message: "Leaderboard error", error: err.message });
  }
};

