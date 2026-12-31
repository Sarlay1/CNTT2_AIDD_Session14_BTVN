const pricePerKg = {wash: 15000, wash_dry: 20000, wash_iron: 30000};

export function calculateTotal(service, weight, express = false) {
  const subtotal = pricePerKg[service] * weight;
  const discounted = weight >= 5 ? subtotal * 0.9 : subtotal;
  return Math.round(express ? discounted * 1.3 : discounted);
}
