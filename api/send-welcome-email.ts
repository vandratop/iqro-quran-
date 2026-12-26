import type { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { email, username, role } = req.body;
  if (!email || !username) return res.status(400).json({ error: 'Email and username required' });

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'IQRO QURAN <onboarding@resend.dev>', // ganti ke noreply@iqroquran.online setelah domain verified di Resend
      to: [email],
      subject: 'Selamat Datang di IQRO Quran Digital – Rincian Akun Anda',
      html: `
        <h2>Assalamu'alaikum, ${username}</h2>
        <p>Akun <strong>IQRO Quran Digital</strong> Anda telah berhasil didaftarkan.</p>
        <ul>
          <li><strong>Username:</strong> ${username}</li>
          <li><strong>Email:</strong> ${email}</li>
          <li><strong>Peran:</strong> ${role || 'Siswa / Santri'}</li>
        </ul>
        <p>Silakan login di <a href="https://www.iqroquran.online/">https://www.iqroquran.online/</a></p>
      `,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    return res.status(500).json({ error: err });
  }
  return res.status(200).json({ success: true });
}