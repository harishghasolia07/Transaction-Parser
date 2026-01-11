import { Hono } from 'hono';
import { authMiddleware, getAuthUser } from '../middleware/auth.js';
import prisma from '../lib/prisma.js';
import { parseTransaction } from '../services/parser.js';

const transactionRoutes = new Hono();

// Extract and save transaction
transactionRoutes.post('/extract', authMiddleware, async (c) => {
    try {
        const user = getAuthUser(c);
        const body = await c.req.json();
        const { text } = body;

        if (!text || typeof text !== 'string') {
            return c.json({ error: 'Text is required' }, 400);
        }

        // Get user's organization
        const userOrg = await prisma.organizationMember.findFirst({
            where: { userId: user.id },
            include: { organization: true },
        });

        if (!userOrg) {
            return c.json({ error: 'User not associated with any organization' }, 400);
        }

        // Smart parsing: detect if it's multi-line single transaction or line-by-line
        const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
        
        if (lines.length === 0) {
            return c.json({ error: 'No valid transaction data found' }, 400);
        }

        // Detect multi-line format:
        // 1. Labeled format: Date:, Description:, Amount:, Balance:
        // 2. Arrow format: text with → symbols indicating amount/balance
        // 3. Multi-line structure without line-by-line date patterns
        const hasLabels = lines.some(l => l.match(/^(Date|Description|Amount|Balance|Available Balance|Txn Date):/i));
        const hasArrows = text.includes('→') && lines.length > 1 && lines.length <= 5;
        const hasMultipleDates = lines.filter(l => l.match(/\b\d{1,2}[-\/]\d{1,2}[-\/]\d{4}\b/)).length > 1;
        
        const isMultiLineFormat = (hasLabels || hasArrows) && !hasMultipleDates && lines.length <= 5;

        const transactions = [];
        
        if (isMultiLineFormat) {
            // Parse as single multi-line transaction
            try {
                const parsed = parseTransaction(text); // Pass full text
                
                const transaction = await prisma.transaction.create({
                    data: {
                        userId: user.id,
                        organizationId: userOrg.organizationId,
                        date: parsed.date,
                        description: parsed.description,
                        amount: parsed.amount,
                        balance: parsed.balance,
                        type: parsed.type,
                        category: parsed.category,
                        confidence: parsed.confidence,
                        rawText: text,
                    },
                });
                
                transactions.push({
                    id: transaction.id,
                    date: transaction.date,
                    description: transaction.description,
                    amount: transaction.amount,
                    balance: transaction.balance,
                    type: transaction.type,
                    category: transaction.category,
                    confidence: transaction.confidence,
                });
            } catch (error) {
                console.error('Failed to parse multi-line transaction:', error);
                return c.json({ error: 'Failed to parse transaction format' }, 400);
            }
        } else {
            // Parse each line as separate transaction
            for (const line of lines) {
                try {
                    const parsed = parseTransaction(line);
                    
                    const transaction = await prisma.transaction.create({
                        data: {
                            userId: user.id,
                            organizationId: userOrg.organizationId,
                            date: parsed.date,
                            description: parsed.description,
                            amount: parsed.amount,
                            balance: parsed.balance,
                            type: parsed.type,
                            category: parsed.category,
                            confidence: parsed.confidence,
                            rawText: line,
                        },
                    });
                    
                    transactions.push({
                        id: transaction.id,
                        date: transaction.date,
                        description: transaction.description,
                        amount: transaction.amount,
                        balance: transaction.balance,
                        type: transaction.type,
                        category: transaction.category,
                        confidence: transaction.confidence,
                    });
                } catch (error) {
                    console.error('Failed to parse line:', line, error);
                    // Continue with next line
                }
            }
        }

        if (transactions.length === 0) {
            return c.json({ error: 'No valid transactions found' }, 400);
        }

        return c.json({
            message: `${transactions.length} transaction${transactions.length > 1 ? 's' : ''} extracted and saved`,
            transactions,
            count: transactions.length,
        }, 201);
    } catch (error) {
        console.error('Extract transaction error:', error);
        return c.json({ error: 'Failed to extract transaction' }, 500);
    }
});

// Get user's transactions with cursor-based pagination
transactionRoutes.get('/', authMiddleware, async (c) => {
    try {
        const user = getAuthUser(c);
        const cursor = c.req.query('cursor');
        const limit = parseInt(c.req.query('limit') || '10');

        // Get user's organization
        const userOrg = await prisma.organizationMember.findFirst({
            where: { userId: user.id },
        });

        if (!userOrg) {
            return c.json({ transactions: [], nextCursor: null });
        }

        // Build query with organization scoping for data isolation
        const where = {
            userId: user.id,
            organizationId: userOrg.organizationId,
        };

        const transactions = await prisma.transaction.findMany({
            where,
            take: limit + 1,
            ...(cursor && {
                cursor: { id: cursor },
                skip: 1,
            }),
            orderBy: [
                { createdAt: 'desc' },
                { id: 'desc' },
            ],
        });

        const hasMore = transactions.length > limit;
        const items = hasMore ? transactions.slice(0, -1) : transactions;
        const nextCursor = hasMore ? items[items.length - 1].id : null;

        return c.json({
            transactions: items.map((t: {
                id: string;
                date: Date;
                description: string;
                amount: number;
                balance: number | null;
                type: string;
                category: string | null;
                confidence: number;
                createdAt: Date;
            }) => ({
                id: t.id,
                date: t.date,
                description: t.description,
                amount: t.amount,
                balance: t.balance,
                type: t.type,
                category: t.category,
                confidence: t.confidence,
                createdAt: t.createdAt,
            })),
            nextCursor,
            hasMore,
        });
    } catch (error) {
        console.error('Get transactions error:', error);
        return c.json({ error: 'Failed to get transactions' }, 500);
    }
});

// Get single transaction by ID (with organization check)
transactionRoutes.get('/:id', authMiddleware, async (c) => {
    try {
        const user = getAuthUser(c);
        const id = c.req.param('id');

        // Get user's organization
        const userOrg = await prisma.organizationMember.findFirst({
            where: { userId: user.id },
        });

        if (!userOrg) {
            return c.json({ error: 'User not associated with any organization' }, 400);
        }

        const transaction = await prisma.transaction.findFirst({
            where: {
                id,
                userId: user.id,
                organizationId: userOrg.organizationId,
            },
        });

        if (!transaction) {
            return c.json({ error: 'Transaction not found' }, 404);
        }

        return c.json({ transaction });
    } catch (error) {
        console.error('Get transaction error:', error);
        return c.json({ error: 'Failed to get transaction' }, 500);
    }
});

export default transactionRoutes;
