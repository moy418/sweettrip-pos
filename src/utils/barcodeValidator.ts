// =================================
// SWEETTRIP POS - BARCODE VALIDATOR
// =================================

export interface BarcodeValidationResult {
  isValid: boolean
  type: 'EAN-13' | 'UPC-A' | 'Code-128' | 'Unknown'
  message: string
}

export class BarcodeValidator {
  // Validar código de barras EAN-13
  static validateEAN13(barcode: string): BarcodeValidationResult {
    if (!/^\d{13}$/.test(barcode)) {
      return {
        isValid: false,
        type: 'EAN-13',
        message: 'EAN-13 debe tener exactamente 13 dígitos'
      }
    }

    // Calcular dígito de verificación
    const digits = barcode.split('').map(Number)
    const checkDigit = digits[12]
    
    let sum = 0
    for (let i = 0; i < 12; i++) {
      sum += digits[i] * (i % 2 === 0 ? 1 : 3)
    }
    
    const calculatedCheckDigit = (10 - (sum % 10)) % 10
    
    if (checkDigit !== calculatedCheckDigit) {
      return {
        isValid: false,
        type: 'EAN-13',
        message: 'Dígito de verificación inválido'
      }
    }

    return {
      isValid: true,
      type: 'EAN-13',
      message: 'Código EAN-13 válido'
    }
  }

  // Validar código de barras UPC-A
  static validateUPCA(barcode: string): BarcodeValidationResult {
    if (!/^\d{12}$/.test(barcode)) {
      return {
        isValid: false,
        type: 'UPC-A',
        message: 'UPC-A debe tener exactamente 12 dígitos'
      }
    }

    // Calcular dígito de verificación
    const digits = barcode.split('').map(Number)
    const checkDigit = digits[11]
    
    let sum = 0
    for (let i = 0; i < 11; i++) {
      sum += digits[i] * (i % 2 === 0 ? 3 : 1)
    }
    
    const calculatedCheckDigit = (10 - (sum % 10)) % 10
    
    if (checkDigit !== calculatedCheckDigit) {
      return {
        isValid: false,
        type: 'UPC-A',
        message: 'Dígito de verificación inválido'
      }
    }

    return {
      isValid: true,
      type: 'UPC-A',
      message: 'Código UPC-A válido'
    }
  }

  // Validar código de barras genérico
  static validateBarcode(barcode: string): BarcodeValidationResult {
    if (!barcode || barcode.trim().length === 0) {
      return {
        isValid: false,
        type: 'Unknown',
        message: 'El código de barras no puede estar vacío'
      }
    }

    const cleanBarcode = barcode.trim()

    // Validar EAN-13 (13 dígitos)
    if (/^\d{13}$/.test(cleanBarcode)) {
      return this.validateEAN13(cleanBarcode)
    }

    // Validar UPC-A (12 dígitos)
    if (/^\d{12}$/.test(cleanBarcode)) {
      return this.validateUPCA(cleanBarcode)
    }

    // Validar códigos de longitud variable (Code-128, etc.)
    if (/^[A-Za-z0-9]{4,20}$/.test(cleanBarcode)) {
      return {
        isValid: true,
        type: 'Code-128',
        message: 'Código de barras válido'
      }
    }

    return {
      isValid: false,
      type: 'Unknown',
      message: 'Formato de código de barras no reconocido'
    }
  }

  // Generar código de barras EAN-13 válido
  static generateEAN13(): string {
    const prefix = '200' // Prefijo para códigos internos
    const company = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
    const product = Math.floor(Math.random() * 100000).toString().padStart(5, '0')
    
    const barcode = prefix + company + product
    
    // Calcular dígito de verificación
    const digits = barcode.split('').map(Number)
    let sum = 0
    for (let i = 0; i < 12; i++) {
      sum += digits[i] * (i % 2 === 0 ? 1 : 3)
    }
    
    const checkDigit = (10 - (sum % 10)) % 10
    
    return barcode + checkDigit.toString()
  }

  // Generar código de barras UPC-A válido
  static generateUPCA(): string {
    const prefix = '20' // Prefijo para códigos internos
    const company = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
    const product = Math.floor(Math.random() * 100000).toString().padStart(5, '0')
    
    const barcode = prefix + company + product
    
    // Calcular dígito de verificación
    const digits = barcode.split('').map(Number)
    let sum = 0
    for (let i = 0; i < 11; i++) {
      sum += digits[i] * (i % 2 === 0 ? 3 : 1)
    }
    
    const checkDigit = (10 - (sum % 10)) % 10
    
    return barcode + checkDigit.toString()
  }

  // Generar código de barras aleatorio válido
  static generateRandomBarcode(): string {
    const types = ['EAN-13', 'UPC-A']
    const type = types[Math.floor(Math.random() * types.length)]
    
    switch (type) {
      case 'EAN-13':
        return this.generateEAN13()
      case 'UPC-A':
        return this.generateUPCA()
      default:
        return this.generateEAN13()
    }
  }
}

export default BarcodeValidator
