import Client from "../models/client.model.js";

export const createClient = async (req, res) => {
  try {
    const userId = req.user.id; // from auth middleware
    const { name, email, company, phone, address, country } = req.body;

    const client = await Client.create({
      userId,
      name,
      email,
      company,
      phone,
      address,
      country,
    });

    res.json({ message: "Client created successfully", client });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getClients = async (req, res) => {
  try {
    const userId = req.user.id;

    const search = req.query.search || "";

    const clients = await Client.find({
      userId,
      name: { $regex: search, $options: "i" }
    }).sort({ createdAt: -1 });

    res.json(clients);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



export const getClientById = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);

    if (!client) return res.status(404).json({ message: "Client not found" });

    res.json(client);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateClient = async (req, res) => {
  try {
    const updated = await Client.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: "Client not found" });

    res.json({ message: "Client updated", updated });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const deleteClient = async (req, res) => {
  try {
    const deleted = await Client.findByIdAndDelete(req.params.id);

    if (!deleted) return res.status(404).json({ message: "Client not found" });

    res.json({ message: "Client deleted" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

