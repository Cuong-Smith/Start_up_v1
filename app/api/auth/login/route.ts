import { NextResponse } from 'next/server';

type LoginBody = {
  email?: string;
  password?: string;
};

const validateEmail = (email: string) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as LoginBody;
    const email = body.email?.trim() || '';
    const password = body.password || '';

    if (!email || !password) {
      return NextResponse.json(
        {
          success: false,
          message: 'Email và password là bắt buộc',
        },
        { status: 400 }
      );
    }

    if (!validateEmail(email)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Email không hợp lệ',
        },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        {
          success: false,
          message: 'Password phải có ít nhất 6 ký tự',
        },
        { status: 400 }
      );
    }

    // TODO:
    // 1) Kiểm tra user trong database
    // 2) So sánh password đã hash
    // 3) Sinh JWT/session token thật

    const fakeToken = `token_${Date.now()}`;
    const user = {
      id: `user_${Date.now()}`,
      email,
      name: email.split('@')[0],
      plan: 'free',
      uploadsRemaining: 2,
      provider: 'email',
    };

    const response = NextResponse.json(
      {
        success: true,
        message: 'Đăng nhập thành công',
        user,
      },
      { status: 200 }
    );

    response.cookies.set('token', fakeToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 ngày
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);

    return NextResponse.json(
      {
        success: false,
        message: 'Có lỗi xảy ra khi đăng nhập',
      },
      { status: 500 }
    );
  }
}