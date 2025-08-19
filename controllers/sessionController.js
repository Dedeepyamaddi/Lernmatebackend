import Session from "../models/Session.js";

export const createSession = async (req, res) => {
  try {
    const session = await Session.create(req.body);
    res.status(201).json(session);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const getSessions = async (req, res) => {
  const sessions = await Session.find().populate("student tutor");
  res.json(sessions);
};
