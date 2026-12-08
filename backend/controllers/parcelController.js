const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const calculateCharge = require('../utils/charge');
const parcelEvents = require('../events/parcelEvents');

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
const fail = (res, code, message) => res.status(code).json({ success: false, message });

exports.bookParcel = async (req, res) => {
  const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body;

  const hub = originHubId && (await Hub.findById(originHubId));
  if (!hub || !hub.isOperational) return fail(res, 400, 'Origin hub not found or not operational');

  const parcel = await Parcel.create({
    trackingId: `SP${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`,
    customerId: req.user.id,
    originHubId,
    destinationCity,
    weightKg,
    serviceType,
    charge: calculateCharge(weightKg, serviceType), // client charge is ignored
  });

  const customer = await Customer.findById(req.user.id);
  parcelEvents.emit('parcel-booked', {
    trackingId: parcel.trackingId,
    destinationCity: parcel.destinationCity,
    email: customer?.email,
  });

  res.status(201).json({ success: true, parcel }); // does not wait for the notification
};

exports.myParcels = async (req, res) => {
  const parcels = await Parcel.find({ customerId: req.user.id })
    .sort({ createdAt: -1 })
    .populate('originHubId', 'name city pincode');
  res.json({ success: true, parcels });
};

exports.cancelParcel = async (req, res) => {
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) return fail(res, 404, 'Parcel not found');
  if (parcel.customerId.toString() !== req.user.id) return fail(res, 403, 'Not your parcel');
  if (parcel.status !== 'booked') return fail(res, 400, 'Only booked parcels can be cancelled');

  parcel.status = 'cancelled';
  await parcel.save();
  await parcel.populate('originHubId', 'name city pincode');
  res.json({ success: true, parcel });
};

exports.updateStatus = async (req, res) => {
  const { status } = req.body || {};
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) return fail(res, 404, 'Parcel not found');

  const current = FLOW.indexOf(parcel.status); // -1 when cancelled
  if (current === -1 || FLOW.indexOf(status) !== current + 1) {
    return fail(res, 400, `Cannot move from ${parcel.status} to ${status}`);
  }

  // update only if nobody changed the status in the meantime
  const updated = await Parcel.findOneAndUpdate(
    { _id: parcel._id, status: parcel.status },
    { status },
    { returnDocument: 'after' }
  );
  if (!updated) return fail(res, 400, 'Parcel was already updated, please refresh');
  res.json({ success: true, parcel: updated });
};
