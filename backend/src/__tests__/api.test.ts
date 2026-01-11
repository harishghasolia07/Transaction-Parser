// API client tests - testing transaction endpoint integration
import { parseTransaction } from '../services/parser';

describe('Transaction API Integration', () => {
  test('should parse transaction successfully', () => {
    const result = parseTransaction('Date: 11 Dec 2025\nDescription: STARBUCKS\nAmount: -420.00\nBalance after transaction: 18,420.50');
    expect(result).toBeDefined();
    expect(result.description).toBe('STARBUCKS');
    expect(result.amount).toBe(420);
  });

  test('should handle multi-line format with arrows', () => {
    const result = parseTransaction('Uber Ride * Airport Drop\n12/11/2025 → ₹1,250.00 debited\nAvailable Balance → ₹17,170.50');
    expect(result).toBeDefined();
    expect(result.amount).toBe(1250);
  });

  test('should parse messy single-line format', () => {
    const result = parseTransaction('txn123 2025-12-10 Amazon.in Order #403-1234567-8901234 ₹2,999.00 Dr Bal 14171.50 Shopping');
    expect(result).toBeDefined();
    expect(result.amount).toBe(2999);
    expect(result.category).toBe('Shopping');
  });
});
