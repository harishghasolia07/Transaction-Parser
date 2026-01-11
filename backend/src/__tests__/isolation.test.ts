import prisma from '../lib/prisma';

describe('Database Connection', () => {
  test('prisma client should be defined', () => {
    expect(prisma).toBeDefined();
  });

  test('should have User model', () => {
    expect(prisma.user).toBeDefined();
  });

  test('should have Transaction model', () => {
    expect(prisma.transaction).toBeDefined();
  });

  test('should have Organization model', () => {
    expect(prisma.organization).toBeDefined();
  });

  test('should have OrganizationMember model', () => {
    expect(prisma.organizationMember).toBeDefined();
  });
});
