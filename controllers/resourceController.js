import Resource from "../models/Resource.js";

export const createResource = async (req, res) => {
  try {
    const resource = await Resource.create(req.body);
    res.status(201).json(resource);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const getResources = async (req, res) => {
  const resources = await Resource.find().populate("uploadedBy");
  res.json(resources);
};
