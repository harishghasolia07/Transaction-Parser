import { Hono } from 'hono';
import { auth } from '../lib/auth.js';
import prisma from '../lib/prisma.js';

const authRoutes = new Hono();

// Register endpoint
authRoutes.post('/register', async (c) => {
  try {
    const body = await c.req.json();
    const { email, password, name } = body;

    if (!email || !password) {
      return c.json({ error: 'Email and password are required' }, 400);
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return c.json({ error: 'User already exists' }, 400);
    }

    // Create user using Better Auth
    const result = await auth.api.signUpEmail({
      body: {
        email,
        password,
        name,
      },
    });

    if (!result) {
      return c.json({ error: 'Failed to create user' }, 500);
    }

    // Create a default organization for the user
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (user) {
      const org = await prisma.organization.create({
        data: {
          name: `${name || email}'s Organization`,
          members: {
            create: {
              userId: user.id,
              role: 'owner',
            },
          },
        },
      });

      console.log(`Created organization ${org.id} for user ${user.id}`);
    }

    return c.json({
      message: 'User created successfully',
      user: {
        email,
        name,
      },
    }, 201);
  } catch (error) {
    console.error('Register error:', error);
    return c.json({ error: 'Failed to register user' }, 500);
  }
});

// Login endpoint
authRoutes.post('/login', async (c) => {
  try {
    const body = await c.req.json();
    const { email, password } = body;

    if (!email || !password) {
      return c.json({ error: 'Email and password are required' }, 400);
    }

    // Sign in using Better Auth
    const result = await auth.api.signInEmail({
      body: {
        email,
        password,
      },
    });

    if (!result) {
      return c.json({ error: 'Invalid credentials' }, 401);
    }

    // Get user's organization
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        organizations: {
          include: {
            organization: true,
          },
          take: 1,
        },
      },
    });

    return c.json({
      message: 'Login successful',
      token: result.token,
      user: {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
        organizationId: user?.organizations[0]?.organizationId,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return c.json({ error: 'Invalid credentials' }, 401);
  }
});

// Logout endpoint
authRoutes.post('/logout', async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      await auth.api.signOut({
        headers: new Headers({
          Authorization: authHeader,
        }),
      });
    }

    return c.json({ message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error);
    return c.json({ error: 'Failed to logout' }, 500);
  }
});

// Get current user
authRoutes.get('/me', async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const session = await auth.api.getSession({
      headers: new Headers({
        Authorization: authHeader,
      }),
    });

    if (!session || !session.user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    // Get user's organization
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        organizations: {
          include: {
            organization: true,
          },
          take: 1,
        },
      },
    });

    return c.json({
      user: {
        id: session.user.id,
        email: session.user.email,
        name: session.user.name,
        organizationId: user?.organizations[0]?.organizationId,
      },
    });
  } catch (error) {
    console.error('Get user error:', error);
    return c.json({ error: 'Failed to get user' }, 500);
  }
});

export default authRoutes;
