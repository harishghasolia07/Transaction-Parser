import { parseTransaction } from '../services/parser';

describe('Transaction Parser', () => {
  test('should parse Sample 1 - Standard format', () => {
    const text = `Date: 11 Dec 2025
Description: STARBUCKS COFFEE MUMBAI
Amount: -420.00
Balance after transaction: 18,420.50`;

    const result = parseTransaction(text);

    expect(result.date).toBeInstanceOf(Date);
    expect(result.date.getDate()).toBe(11);
    expect(result.date.getMonth()).toBe(11); // December
    expect(result.description).toContain('STARBUCKS');
    expect(result.amount).toBe(420);
    expect(result.balance).toBe(18420.50);
    expect(result.type).toBe('debit');
    expect(result.confidence).toBeGreaterThan(0.5);
  });

  test('should parse Sample 2 - Indian rupee format', () => {
    const text = `Uber Ride * Airport Drop
12/11/2025 → ₹1,250.00 debited
Available Balance → ₹17,170.50`;

    const result = parseTransaction(text);

    expect(result.date).toBeInstanceOf(Date);
    expect(result.description).toContain('Uber');
    expect(result.amount).toBe(1250);
    expect(result.balance).toBe(17170.50);
    expect(result.type).toBe('debit');
    expect(result.category).toBe('Transportation');
  });

  test('should parse Sample 3 - Messy format', () => {
    const text = `txn123 2025-12-10 Amazon.in Order #403-1234567-8901234 ₹2,999.00 Dr Bal 14171.50 Shopping`;

    const result = parseTransaction(text);

    expect(result.date).toBeInstanceOf(Date);
    expect(result.date.getFullYear()).toBe(2025);
    expect(result.description).toContain('Amazon');
    expect(result.amount).toBe(2999);
    expect(result.balance).toBe(14171.50);
    expect(result.type).toBe('debit');
    expect(result.category).toBe('Shopping');
  });

  test('should handle credit transactions', () => {
    const text = `Date: 15 Dec 2025
Description: Salary Credit
Amount: 50000.00 credited
Balance: 68000.00`;

    const result = parseTransaction(text);

    expect(result.type).toBe('credit');
    expect(result.amount).toBe(50000);
  });

  test('should handle missing date gracefully', () => {
    const text = `STARBUCKS COFFEE
Amount: -420.00`;

    const result = parseTransaction(text);

    expect(result.date).toBeInstanceOf(Date);
    expect(result.amount).toBe(420);
    expect(result.confidence).toBeLessThan(0.8);
  });

  test('should return low confidence for incomplete data', () => {
    const text = `Some random text without clear transaction data`;

    const result = parseTransaction(text);

    expect(result.confidence).toBeLessThan(0.5);
  });
});
