/**
 * Generates a unique Patient ID
 * Format: PAT-XXXXXX-XXX
 */
const generatePatientId = () => {
  const prefix    = 'PAT';
  const timestamp = Date.now().toString().slice(-6);
  const random    = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `${prefix}-${timestamp}-${random}`;
};

/**
 * Generates a unique Invoice Number
 * Format: INV-XXXXXX-XXX
 */
const generateInvoiceNumber = () => {
  const prefix    = 'INV';
  const timestamp = Date.now().toString().slice(-6);
  const random    = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `${prefix}-${timestamp}-${random}`;
};

module.exports = { generatePatientId, generateInvoiceNumber };
