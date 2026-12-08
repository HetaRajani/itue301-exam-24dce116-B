// Rs 50 + Rs 20 per kg, x1.5 for express, rounded to the nearest rupee
const calculateCharge = (weightKg, serviceType) => {
  const base = 50 + 20 * weightKg;
  return Math.round(serviceType === 'express' ? base * 1.5 : base);
};

module.exports = calculateCharge;
