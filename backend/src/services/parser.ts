export interface ParsedTransaction {
  date: Date;
  description: string;
  amount: number;
  balance?: number;
  type: 'debit' | 'credit';
  category?: string;
  confidence: number;
}

export function parseTransaction(text: string): ParsedTransaction {
  const input = text.trim();
  
  if (!input) {
    throw new Error('Empty transaction text');
  }

  const lines = input.split('\n').map(l => l.trim()).filter(l => l);
  const fullText = lines.join(' ');

  let date: Date | null = null;
  let description = '';
  let amount = 0;
  let balance: number | undefined;
  let type: 'debit' | 'credit' = 'debit';
  let category: string | undefined;
  let confidence = 0.8;

  // === DATE PARSING ===
  const datePatterns = [
    { regex: /Date:\s*(\d{1,2})\s+([A-Za-z]{3,9})\s+(\d{4})/i, type: 'labeled_month' },
    { regex: /(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/, type: 'dmy' },
    { regex: /(\d{4})-(\d{1,2})-(\d{1,2})/, type: 'iso' },
  ];

  const months: { [key: string]: number } = {
    jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
    jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
  };

  for (const { regex, type: fmt } of datePatterns) {
    const match = fullText.match(regex);
    if (match) {
      if (fmt === 'labeled_month') {
        const day = parseInt(match[1]);
        const monthStr = match[2].toLowerCase().substring(0, 3);
        const month = months[monthStr];
        const year = parseInt(match[3]);
        date = new Date(year, month, day);
      } else if (fmt === 'iso') {
        date = new Date(match[1] + '-' + match[2] + '-' + match[3]);
      } else { // dmy
        date = new Date(match[3] + '-' + match[2] + '-' + match[1]);
      }
      break;
    }
  }

  if (!date) {
    date = new Date();
    confidence -= 0.2;
  }

  // === DESCRIPTION PARSING ===
  // Try to find description from labeled format first
  const descLabelMatch = text.match(/Description:\s*([^\n]+)/i);
  if (descLabelMatch) {
    description = descLabelMatch[1].trim();
  } else {
    // For arrow-based format, extract text before date or arrow
    const arrowMatch = fullText.match(/^([A-Za-z][A-Za-z\s\*]+?)(?:\s+\d{1,2}[-\/]\d{1,2}[-\/]\d{4}|→)/i);
    if (arrowMatch) {
      description = arrowMatch[1].trim();
    }
  }

  // For single-line messy format, extract between date and amount
  if (!description && lines.length === 1) {
    const cleaned = fullText
      .replace(/txn\d+/i, '')
      .replace(/\d{4}-\d{1,2}-\d{1,2}/, '')
      .replace(/₹[\d,]+\.?\d*/g, '')
      .replace(/\s+(Dr|Cr|Debit|Credit)\s+/gi, ' ')
      .replace(/\s+Bal\s+[\d,]+\.?\d*/gi, '')
      .replace(/\s+(Shopping|Salary|Food|Transport)/gi, '')
      .trim();
    
    const words = cleaned.split(/\s+/).filter(w => 
      w.length > 2 && !w.match(/^\d+$/) && w !== 'Order'
    );
    description = words.slice(0, 6).join(' ');
  }

  if (!description) {
    description = 'Transaction';
    confidence -= 0.2;
  }

  // === AMOUNT PARSING ===
  const amountPatterns = [
    /Amount:\s*-?([\d,]+\.?\d*)/i,
    /₹\s*([\d,]+\.?\d*)/,
    /([\d,]+\.\d{2})/,
  ];

  for (const pattern of amountPatterns) {
    const match = fullText.match(pattern);
    if (match) {
      amount = parseFloat(match[1].replace(/,/g, ''));
      break;
    }
  }

  if (amount === 0) {
    confidence -= 0.3;
  }

  // === TYPE DETECTION ===
  if (fullText.match(/debited|debit|withdrawal|Dr\b|-\s*[\d,]/i)) {
    type = 'debit';
  } else if (fullText.match(/credited|credit|deposit|Cr\b/i)) {
    type = 'credit';
  }

  // Handle negative amounts
  if (fullText.includes('-' + amount)) {
    type = 'debit';
    amount = Math.abs(amount);
  }

  // === BALANCE PARSING ===
  const balancePatterns = [
    /Balance after transaction:\s*₹?\s*([\d,]+\.?\d*)/i,
    /Available Balance\s*→\s*₹?\s*([\d,]+\.?\d*)/i,
    /Bal\s+([\d,]+\.?\d*)/i,
    /Balance:\s*₹?\s*([\d,]+\.?\d*)/i,
  ];

  for (const pattern of balancePatterns) {
    const match = fullText.match(pattern);
    if (match) {
      balance = parseFloat(match[1].replace(/,/g, ''));
      break;
    }
  }

  // === CATEGORY DETECTION ===
  const categories: { [key: string]: RegExp } = {
    'Salary': /salary|sal\s+credit/i,
    'Food & Dining': /starbucks|coffee|zomato|swiggy|restaurant|cafe|food|dining/i,
    'Transportation': /uber|ola|taxi|transport|ride|airport|atm/i,
    'Shopping': /amazon|flipkart|shopping|store|purchase|pos|order/i,
    'Bills & Utilities': /electricity|bill\s+pay|utility|recharge/i,
    'Transfer': /transfer|neft|imps|upi|rtgs/i,
  };

  for (const [cat, pattern] of Object.entries(categories)) {
    if (fullText.match(pattern) || description.match(pattern)) {
      category = cat;
      confidence += 0.1;
      break;
    }
  }

  return {
    date,
    description,
    amount,
    balance,
    type,
    category,
    confidence: Math.max(0.1, Math.min(1.0, confidence)),
  };
}
