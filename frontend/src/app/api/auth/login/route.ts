import { NextRequest, NextResponse } from 'next/server';

const MOCK_USERS = [
  { email: 'admin@warehouse.com', password: 'password', role: 'admin' },
];

export async function POST(req: NextRequest) {
  const { email, password } = await req.json() as { email: string; password: string };

  const user = MOCK_USERS.find(
    (u) => u.email === email && u.password === password
  );

  if (user) {
    return NextResponse.json({ success: true, token: 'mock-jwt-token', role: user.role });
  }

  return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
}
