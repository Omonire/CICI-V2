export default function handler(_req: any, res: any): void {
  res.status(200).json({
    status: 'ok',
    service: 'cici-gyde-hms-api',
    mode: 'demo',
    time: new Date().toISOString(),
  });
}
