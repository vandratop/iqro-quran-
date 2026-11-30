type Request = {
  method?: string;
};

type Response = {
  setHeader: (name: string, value: string | string[]) => void;
  status: (code: number) => Response;
  json: (body: unknown) => void;
};

export default function handler(req: Request, res: Response) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  // Atribut cookie harus cocok dengan cookie yang dipasang oleh login.ts.
  res.setHeader(
    'Set-Cookie',
    'iqro_pi_session=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; Secure; SameSite=None; Partitioned'
  );

  return res.status(200).json({ success: true });
}
