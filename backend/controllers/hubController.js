const Hub = require('../models/Hub');
const cache = require('../cache/cache');

const KEY = 'hubs:all';

exports.getHubs = async (req, res) => {
  const cached = cache.get(KEY);
  if (cached) {
    res.set('X-Cache', 'HIT');
    return res.json({ success: true, hubs: cached });
  }
  const hubs = await Hub.find().lean(); // lean() returns plain objects
  cache.set(KEY, hubs);
  res.set('X-Cache', 'MISS');
  res.json({ success: true, hubs });
};

exports.toggleHub = async (req, res) => {
  const hub = await Hub.findById(req.params.id);
  if (!hub) return res.status(404).json({ success: false, message: 'Hub not found' });

  hub.isOperational = !hub.isOperational;
  await hub.save();
  cache.del(KEY); // next GET is a MISS
  res.json({ success: true, hub });
};
